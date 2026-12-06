using Microsoft.Win32;
using System;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Net.NetworkInformation;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Automation;
using System.Windows.Forms;
using Windows.Foundation;
using Windows.Media.Control;
using Windows.Storage.Streams;

namespace WinIslandBridge
{
    class Program
    {
        private static readonly object OutputLock = new object();
        private static readonly JavaScriptSerializer Json = new JavaScriptSerializer { MaxJsonLength = 16 * 1024 * 1024 };
        private static volatile bool _running = true;

        private static GlobalSystemMediaTransportControlsSessionManager _smtcManager;
        private static string _lastArtKey = "";
        private static string _cachedArtDataUrl = "";

        // Audio COM objects
        private static IMMDeviceEnumerator _deviceEnum;
        private static IAudioMeterInformation _meterInfo;
        private static IAudioEndpointVolume _endpointVolume;
        private static DateTime _lastAudioDeviceCheck = DateTime.MinValue;

        // CPU & Net delta state
        private static ulong _prevIdleTime;
        private static ulong _prevKernelTime;
        private static ulong _prevUserTime;
        private static bool _hasCpuSample;
        private static long _prevBytesRx;
        private static long _prevBytesTx;
        private static DateTime _prevNetTime = DateTime.MinValue;
        private static volatile bool _keepAwake = false;

        // Clipboard & Explorer copy progress state
        private static uint _lastClipSeq = 0;
        private static bool _wasExplorerCopyActive = false;
        private static DateTime _at100Since = DateTime.MinValue;
        private static bool _suppressed100Hwnd = false;
        private static IntPtr _lastShellHwnd = IntPtr.Zero;

        static int Main(string[] args)
        {
            Console.OutputEncoding = Encoding.UTF8;
            Console.InputEncoding = Encoding.UTF8;

            bool once = false;
            for (int i = 0; i < args.Length; i++)
            {
                if (string.Equals(args[i], "--once", StringComparison.OrdinalIgnoreCase))
                    once = true;
            }

            try
            {
                InitSmtc();
            }
            catch
            {
            }

            RefreshAudioInterfaces(true);
            SampleCpuPercent();
            SampleNetworkBytesPerSec();

            if (once)
            {
                Thread.Sleep(180);
                var snapshot = BuildTickPayload(true);
                EmitJson(snapshot);
                return 0;
            }

            Thread stdinThread = new Thread(ReadCommandsLoop);
            stdinThread.IsBackground = true;
            stdinThread.Start();

            // Dedicated STA thread for native Windows Clipboard (Text, Image, and CF_HDROP File Lists)
            Thread clipThread = new Thread(ClipboardLoop);
            clipThread.SetApartmentState(ApartmentState.STA);
            clipThread.IsBackground = true;
            clipThread.Start();

            int tickCount = 0;
            while (_running)
            {
                try
                {
                    bool includeSlowFields = (tickCount % 5 == 0);
                    if (tickCount % 40 == 0)
                    {
                        RefreshAudioInterfaces(false);
                    }
                    if (tickCount % 4 == 0)
                    {
                        CheckExplorerCopyProgress();
                    }
                    var payload = BuildTickPayload(includeSlowFields);
                    EmitJson(payload);
                    tickCount++;
                }
                catch (Exception ex)
                {
                    EmitError("tick", ex.Message);
                }
                Thread.Sleep(65);
            }

            return 0;
        }

        private static void EmitJson(object obj)
        {
            string line = Json.Serialize(obj);
            lock (OutputLock)
            {
                Console.WriteLine(line);
                Console.Out.Flush();
            }
        }

        private static void EmitError(string scope, string message)
        {
            var err = new Dictionary<string, object>();
            err["type"] = "error";
            err["scope"] = scope;
            err["message"] = message ?? "";
            EmitJson(err);
        }

        // Dedicated STA Clipboard Monitor using GetClipboardSequenceNumber()
        private static void ClipboardLoop()
        {
            _lastClipSeq = GetClipboardSequenceNumber();
            // Seed initial clipboard item once on startup
            EmitCurrentClipboardSnapshot(true);

            while (_running)
            {
                try
                {
                    uint seq = GetClipboardSequenceNumber();
                    if (seq != 0 && seq != _lastClipSeq)
                    {
                        _lastClipSeq = seq;
                        // Brief delay so source app finishes committing all clipboard formats
                        Thread.Sleep(45);
                        EmitCurrentClipboardSnapshot(false);
                    }
                }
                catch
                {
                }
                Thread.Sleep(180);
            }
        }

        private static void EmitCurrentClipboardSnapshot(bool isSeed)
        {
            for (int attempt = 0; attempt < 3; attempt++)
            {
                try
                {
                    if (Clipboard.ContainsFileDropList())
                    {
                        StringCollection drop = Clipboard.GetFileDropList();
                        if (drop != null && drop.Count > 0)
                        {
                            var files = new List<Dictionary<string, object>>();
                            long totalBytes = 0;
                            for (int i = 0; i < drop.Count && i < 20; i++)
                            {
                                string p = drop[i];
                                if (string.IsNullOrEmpty(p)) continue;
                                var f = new Dictionary<string, object>();
                                f["path"] = p;
                                f["name"] = Path.GetFileName(p);
                                bool isDir = Directory.Exists(p);
                                f["isDir"] = isDir;
                                long sz = 0;
                                if (!isDir && File.Exists(p))
                                {
                                    try { sz = new FileInfo(p).Length; } catch { sz = 0; }
                                }
                                f["size"] = sz;
                                totalBytes += sz;
                                files.Add(f);
                            }
                            if (files.Count > 0)
                            {
                                var ev = new Dictionary<string, object>();
                                ev["type"] = "clipboard";
                                ev["kind"] = "files";
                                ev["isSeed"] = isSeed;
                                ev["seq"] = _lastClipSeq;
                                ev["totalCount"] = drop.Count;
                                ev["totalSize"] = totalBytes;
                                ev["files"] = files;
                                EmitJson(ev);
                                return;
                            }
                        }
                    }

                    if (Clipboard.ContainsImage())
                    {
                        using (Image img = Clipboard.GetImage())
                        {
                            if (img != null)
                            {
                                using (var ms = new MemoryStream())
                                {
                                    img.Save(ms, ImageFormat.Png);
                                    byte[] pngBytes = ms.ToArray();
                                    var ev = new Dictionary<string, object>();
                                    ev["type"] = "clipboard";
                                    ev["kind"] = "image";
                                    ev["isSeed"] = isSeed;
                                    ev["seq"] = _lastClipSeq;
                                    ev["width"] = img.Width;
                                    ev["height"] = img.Height;
                                    ev["pngBase64"] = Convert.ToBase64String(pngBytes);
                                    EmitJson(ev);
                                    return;
                                }
                            }
                        }
                    }

                    if (Clipboard.ContainsText())
                    {
                        string txt = Clipboard.GetText();
                        if (!string.IsNullOrEmpty(txt))
                        {
                            var ev = new Dictionary<string, object>();
                            ev["type"] = "clipboard";
                            ev["kind"] = "text";
                            ev["isSeed"] = isSeed;
                            ev["seq"] = _lastClipSeq;
                            ev["text"] = txt;
                            EmitJson(ev);
                            return;
                        }
                    }

                    return;
                }
                catch
                {
                    Thread.Sleep(55);
                }
            }
        }

        // Real-time Windows File Explorer Copy/Move Progress via visible OperationStatusWindow
        private static IntPtr FindVisibleOperationStatusWindow()
        {
            IntPtr found = IntPtr.Zero;
            EnumWindows(delegate(IntPtr h, IntPtr lParam)
            {
                if (!IsWindowVisible(h)) return true;
                StringBuilder cls = new StringBuilder(64);
                GetClassName(h, cls, cls.Capacity);
                if (string.Equals(cls.ToString(), "OperationStatusWindow", StringComparison.Ordinal))
                {
                    RECT r;
                    if (GetWindowRect(h, out r) && (r.Right - r.Left) > 40 && (r.Bottom - r.Top) > 40)
                    {
                        found = h;
                        return false;
                    }
                }
                return true;
            }, IntPtr.Zero);
            return found;
        }

        private static void CheckExplorerCopyProgress()
        {
            try
            {
                IntPtr hwnd = FindVisibleOperationStatusWindow();
                if (hwnd == IntPtr.Zero)
                {
                    _at100Since = DateTime.MinValue;
                    _suppressed100Hwnd = false;
                    _lastShellHwnd = IntPtr.Zero;
                    if (_wasExplorerCopyActive)
                    {
                        _wasExplorerCopyActive = false;
                        var doneEv = new Dictionary<string, object>();
                        doneEv["type"] = "shellCopy";
                        doneEv["active"] = false;
                        EmitJson(doneEv);
                    }
                    return;
                }

                if (hwnd != _lastShellHwnd)
                {
                    _lastShellHwnd = hwnd;
                    _at100Since = DateTime.MinValue;
                    _suppressed100Hwnd = false;
                }

                if (_suppressed100Hwnd) return;

                string title = GetWindowTitleText(hwnd);
                double percent = -1;
                string speedText = "";
                string itemText = "";
                string detailText = "";

                try
                {
                    AutomationElement winEl = AutomationElement.FromHandle(hwnd);
                    if (winEl != null)
                    {
                        var progEl = winEl.FindFirst(
                            TreeScope.Descendants,
                            new PropertyCondition(AutomationElement.ControlTypeProperty, ControlType.ProgressBar)
                        );
                        if (progEl != null)
                        {
                            object patObj;
                            if (progEl.TryGetCurrentPattern(RangeValuePattern.Pattern, out patObj))
                            {
                                var rvp = patObj as RangeValuePattern;
                                if (rvp != null && rvp.Current.Maximum > 0)
                                {
                                    percent = Math.Max(0, Math.Min(100, (rvp.Current.Value / rvp.Current.Maximum) * 100.0));
                                }
                            }
                        }

                        var textEls = winEl.FindAll(
                            TreeScope.Descendants,
                            new PropertyCondition(AutomationElement.ControlTypeProperty, ControlType.Text)
                        );
                        for (int i = 0; i < textEls.Count && i < 24; i++)
                        {
                            string nm = textEls[i].Current.Name ?? "";
                            if (string.IsNullOrEmpty(nm)) continue;
                            if (percent < 0 && nm.IndexOf('%') >= 0)
                            {
                                Match m = Regex.Match(nm, @"(\d+(?:\.\d+)?)\s*%");
                                if (m.Success)
                                {
                                    double p;
                                    if (double.TryParse(m.Groups[1].Value, out p)) percent = p;
                                }
                            }
                            if (nm.IndexOf("/s", StringComparison.OrdinalIgnoreCase) >= 0 && string.IsNullOrEmpty(speedText))
                                speedText = nm;
                            else if (nm.IndexOf("Name:", StringComparison.OrdinalIgnoreCase) >= 0 && string.IsNullOrEmpty(itemText))
                                itemText = nm;
                            else if (nm.IndexOf("remaining", StringComparison.OrdinalIgnoreCase) >= 0 && string.IsNullOrEmpty(detailText))
                                detailText = nm;
                        }
                    }
                }
                catch
                {
                }

                if (percent < 0 && !string.IsNullOrEmpty(title))
                {
                    Match m = Regex.Match(title, @"(\d+(?:\.\d+)?)\s*%");
                    if (m.Success)
                    {
                        double p;
                        if (double.TryParse(m.Groups[1].Value, out p)) percent = p;
                    }
                }

                if (percent >= 99.9)
                {
                    if (_at100Since == DateTime.MinValue) _at100Since = DateTime.UtcNow;
                    if ((DateTime.UtcNow - _at100Since).TotalSeconds > 1.4)
                    {
                        _suppressed100Hwnd = true;
                        if (_wasExplorerCopyActive)
                        {
                            _wasExplorerCopyActive = false;
                            var doneEv = new Dictionary<string, object>();
                            doneEv["type"] = "shellCopy";
                            doneEv["active"] = false;
                            EmitJson(doneEv);
                        }
                        return;
                    }
                }
                else
                {
                    _at100Since = DateTime.MinValue;
                }

                _wasExplorerCopyActive = true;
                var ev = new Dictionary<string, object>();
                ev["type"] = "shellCopy";
                ev["active"] = true;
                ev["title"] = string.IsNullOrEmpty(title) ? "Copying Files" : title;
                ev["percent"] = percent >= 0 ? Math.Round(percent, 1) : -1;
                ev["item"] = itemText;
                ev["speed"] = speedText;
                ev["detail"] = detailText;
                EmitJson(ev);
            }
            catch
            {
            }
        }

        private static string GetWindowTitleText(IntPtr hwnd)
        {
            int len = GetWindowTextLength(hwnd);
            if (len <= 0) return "";
            var sb = new StringBuilder(len + 1);
            GetWindowText(hwnd, sb, sb.Capacity);
            return sb.ToString();
        }

        private static T AwaitOp<T>(IAsyncOperation<T> op)
        {
            if (op == null) return default(T);
            using (var done = new ManualResetEventSlim(false))
            {
                op.Completed = delegate(IAsyncOperation<T> asyncInfo, AsyncStatus status)
                {
                    done.Set();
                };
                if (!done.IsSet && op.Status == AsyncStatus.Started)
                    done.Wait(3000);
                if (op.Status == AsyncStatus.Completed)
                    return op.GetResults();
                return default(T);
            }
        }

        private static void InitSmtc()
        {
            _smtcManager = AwaitOp(GlobalSystemMediaTransportControlsSessionManager.RequestAsync());
        }

        private static void ReadCommandsLoop()
        {
            try
            {
                string line;
                while (_running && (line = Console.ReadLine()) != null)
                {
                    line = line.Trim();
                    if (line.Length == 0) continue;
                    try
                    {
                        var cmdObj = Json.Deserialize<Dictionary<string, object>>(line);
                        if (cmdObj == null || !cmdObj.ContainsKey("cmd")) continue;
                        string cmd = Convert.ToString(cmdObj["cmd"]);
                        HandleCommand(cmd, cmdObj);
                    }
                    catch (Exception ex)
                    {
                        EmitError("cmd", ex.Message);
                    }
                }
            }
            catch
            {
            }
            _running = false;
        }

        private static void HandleCommand(string cmd, Dictionary<string, object> payload)
        {
            if (cmd == "quit")
            {
                _running = false;
                return;
            }

            if (cmd == "setVolume" && payload.ContainsKey("level"))
            {
                float level = Math.Max(0f, Math.Min(1f, Convert.ToSingle(payload["level"])));
                SetMasterVolume(level);
                return;
            }

            if (cmd == "toggleMute")
            {
                ToggleMasterMute();
                return;
            }

            if (cmd == "setAwake" && payload.ContainsKey("enabled"))
            {
                bool on = Convert.ToBoolean(payload["enabled"]);
                _keepAwake = on;
                SetThreadExecutionState(on ? 0x80000003u : 0x80000000u);
                return;
            }

            if (cmd == "playPause" || cmd == "next" || cmd == "prev" || cmd == "stop" || cmd == "seek")
            {
                HandleMediaCommand(cmd, payload);
            }
        }

        private static void HandleMediaCommand(string cmd, Dictionary<string, object> payload)
        {
            bool handled = false;
            try
            {
                if (_smtcManager == null)
                    _smtcManager = AwaitOp(GlobalSystemMediaTransportControlsSessionManager.RequestAsync());

                var session = _smtcManager != null ? _smtcManager.GetCurrentSession() : null;
                if (session != null)
                {
                    if (cmd == "playPause")
                        handled = AwaitOp(session.TryTogglePlayPauseAsync());
                    else if (cmd == "next")
                        handled = AwaitOp(session.TrySkipNextAsync());
                    else if (cmd == "prev")
                        handled = AwaitOp(session.TrySkipPreviousAsync());
                    else if (cmd == "stop")
                        handled = AwaitOp(session.TryStopAsync());
                    else if (cmd == "seek" && payload.ContainsKey("seconds"))
                    {
                        double sec = Math.Max(0.0, Convert.ToDouble(payload["seconds"]));
                        long ticks = (long)(sec * TimeSpan.TicksPerSecond);
                        handled = AwaitOp(session.TryChangePlaybackPositionAsync(ticks));
                    }
                }
            }
            catch
            {
                handled = false;
            }

            if (!handled)
            {
                if (cmd == "playPause") SendMediaKey(0xB3);
                else if (cmd == "next") SendMediaKey(0xB0);
                else if (cmd == "prev") SendMediaKey(0xB1);
                else if (cmd == "stop") SendMediaKey(0xB2);
            }
        }

        private static Dictionary<string, object> BuildTickPayload(bool includeSlowFields)
        {
            var dict = new Dictionary<string, object>();
            dict["type"] = "state";
            dict["ts"] = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

            float peak = GetAudioPeak();
            dict["audioPeak"] = Math.Round(peak, 4);
            dict["mouseDown"] = (GetAsyncKeyState(0x01) & 0x8000) != 0;
            dict["capsLock"] = (GetKeyState(0x14) & 0x0001) != 0;
            dict["keepAwake"] = _keepAwake;

            float vol = -1f;
            bool muted = false;
            GetMasterVolume(out vol, out muted);
            dict["volume"] = vol >= 0f ? Math.Round(vol, 3) : -1;
            dict["muted"] = muted;

            if (includeSlowFields)
            {
                dict["stats"] = ReadSystemStats();
                dict["privacy"] = ReadPrivacySensors();
                try
                {
                    dict["media"] = ReadMediaState();
                }
                catch
                {
                    dict["media"] = EmptyMedia();
                }
            }

            return dict;
        }

        private static Dictionary<string, object> EmptyMedia()
        {
            var m = new Dictionary<string, object>();
            m["active"] = false;
            m["title"] = "";
            m["artist"] = "";
            m["album"] = "";
            m["app"] = "";
            m["status"] = "Closed";
            m["positionSec"] = 0.0;
            m["durationSec"] = 0.0;
            m["thumbnail"] = "";
            return m;
        }

        private static Dictionary<string, object> ReadMediaState()
        {
            if (_smtcManager == null)
                _smtcManager = AwaitOp(GlobalSystemMediaTransportControlsSessionManager.RequestAsync());

            if (_smtcManager == null) return EmptyMedia();

            var session = _smtcManager.GetCurrentSession();
            if (session == null)
            {
                var sessions = _smtcManager.GetSessions();
                if (sessions != null && sessions.Count > 0)
                    session = sessions[0];
            }

            if (session == null)
            {
                _lastArtKey = "";
                _cachedArtDataUrl = "";
                return EmptyMedia();
            }

            var props = AwaitOp(session.TryGetMediaPropertiesAsync());
            var playback = session.GetPlaybackInfo();
            var timeline = session.GetTimelineProperties();

            string title = props != null ? (props.Title ?? "") : "";
            string artist = props != null ? (props.Artist ?? "") : "";
            string album = props != null ? (props.AlbumTitle ?? "") : "";
            string rawApp = session.SourceAppUserModelId ?? "";
            string appName = FormatAppName(rawApp);
            string status = playback != null ? playback.PlaybackStatus.ToString() : "Unknown";

            double durationSec = 0.0;
            double positionSec = 0.0;
            if (timeline != null)
            {
                durationSec = Math.Max(0.0, (timeline.EndTime - timeline.StartTime).TotalSeconds);
                positionSec = Math.Max(0.0, (timeline.Position - timeline.StartTime).TotalSeconds);
                if (status == "Playing" && timeline.LastUpdatedTime.Year > 2000)
                {
                    double elapsed = (DateTimeOffset.UtcNow - timeline.LastUpdatedTime).TotalSeconds;
                    if (elapsed > 0 && elapsed < 3600)
                        positionSec += elapsed;
                }
                if (durationSec > 0 && positionSec > durationSec)
                    positionSec = durationSec;
            }

            string artKey = appName + "|" + title + "|" + artist;
            if (artKey != _lastArtKey)
            {
                _lastArtKey = artKey;
                _cachedArtDataUrl = "";
                if (props != null && props.Thumbnail != null)
                {
                    _cachedArtDataUrl = ReadThumbnailDataUrl(props.Thumbnail);
                }
            }

            var m = new Dictionary<string, object>();
            m["active"] = !string.IsNullOrEmpty(title) || !string.IsNullOrEmpty(artist) || status == "Playing";
            m["title"] = title;
            m["artist"] = artist;
            m["album"] = album;
            m["app"] = appName;
            m["status"] = status;
            m["positionSec"] = Math.Round(positionSec, 2);
            m["durationSec"] = Math.Round(durationSec, 2);
            m["thumbnail"] = _cachedArtDataUrl ?? "";
            return m;
        }

        private static string ReadThumbnailDataUrl(IRandomAccessStreamReference thumbRef)
        {
            try
            {
                using (var stream = AwaitOp(thumbRef.OpenReadAsync()))
                {
                    if (stream == null || stream.Size == 0 || stream.Size > 2 * 1024 * 1024)
                        return "";
                    uint size = (uint)stream.Size;
                    using (var reader = new DataReader(stream.GetInputStreamAt(0)))
                    {
                        uint loaded = AwaitOp(reader.LoadAsync(size));
                        if (loaded == 0) return "";
                        byte[] bytes = new byte[loaded];
                        reader.ReadBytes(bytes);
                        string mime = "image/png";
                        if (bytes.Length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF)
                            mime = "image/jpeg";
                        else if (bytes.Length >= 4 && bytes[0] == 0x52 && bytes[1] == 0x49)
                            mime = "image/webp";
                        return "data:" + mime + ";base64," + Convert.ToBase64String(bytes);
                    }
                }
            }
            catch
            {
                return "";
            }
        }

        private static string FormatAppName(string raw)
        {
            if (string.IsNullOrEmpty(raw)) return "Media";
            string lower = raw.ToLowerInvariant();
            if (lower.Contains("spotify")) return "Spotify";
            if (lower.Contains("chrome")) return "Chrome";
            if (lower.Contains("msedge") || lower.Contains("edge")) return "Edge";
            if (lower.Contains("firefox")) return "Firefox";
            if (lower.Contains("brave")) return "Brave";
            if (lower.Contains("vlc")) return "VLC";
            if (lower.Contains("applemusic")) return "Apple Music";
            if (lower.Contains("zune") || lower.Contains("mediaplayer")) return "Media Player";
            int bang = raw.IndexOf('!');
            if (bang > 0) raw = raw.Substring(0, bang);
            int dot = raw.LastIndexOf('.');
            if (dot >= 0 && dot < raw.Length - 1) raw = raw.Substring(dot + 1);
            if (raw.EndsWith(".exe", StringComparison.OrdinalIgnoreCase))
                raw = raw.Substring(0, raw.Length - 4);
            return raw;
        }

        private static Dictionary<string, object> ReadSystemStats()
        {
            var s = new Dictionary<string, object>();
            s["cpuPercent"] = Math.Round(SampleCpuPercent(), 1);

            MEMORYSTATUSEX mem = new MEMORYSTATUSEX();
            mem.dwLength = (uint)Marshal.SizeOf(typeof(MEMORYSTATUSEX));
            if (GlobalMemoryStatusEx(ref mem))
            {
                double totalGb = mem.ullTotalPhys / (1024.0 * 1024.0 * 1024.0);
                double availGb = mem.ullAvailPhys / (1024.0 * 1024.0 * 1024.0);
                double usedGb = Math.Max(0.0, totalGb - availGb);
                s["ramPercent"] = (int)mem.dwMemoryLoad;
                s["ramUsedGb"] = Math.Round(usedGb, 1);
                s["ramTotalGb"] = Math.Round(totalGb, 1);
            }
            else
            {
                s["ramPercent"] = 0;
                s["ramUsedGb"] = 0.0;
                s["ramTotalGb"] = 0.0;
            }

            SYSTEM_POWER_STATUS pwr;
            if (GetSystemPowerStatus(out pwr))
            {
                bool hasBattery = (pwr.BatteryFlag & 128) == 0 && pwr.BatteryLifePercent <= 100;
                s["hasBattery"] = hasBattery;
                s["batteryPercent"] = hasBattery ? (int)pwr.BatteryLifePercent : 100;
                s["acConnected"] = pwr.ACLineStatus == 1;
                s["charging"] = (pwr.BatteryFlag & 8) != 0;
            }
            else
            {
                s["hasBattery"] = false;
                s["batteryPercent"] = 100;
                s["acConnected"] = true;
                s["charging"] = false;
            }

            double[] net = SampleNetworkBytesPerSec();
            s["netDownKbps"] = Math.Round(net[0] / 1024.0, 1);
            s["netUpKbps"] = Math.Round(net[1] / 1024.0, 1);

            try
            {
                var sysDrive = new DriveInfo(Path.GetPathRoot(Environment.SystemDirectory));
                if (sysDrive.IsReady)
                {
                    s["diskFreeGb"] = Math.Round(sysDrive.AvailableFreeSpace / (1024.0 * 1024.0 * 1024.0), 1);
                    s["diskTotalGb"] = Math.Round(sysDrive.TotalSize / (1024.0 * 1024.0 * 1024.0), 1);
                }
            }
            catch
            {
            }

            return s;
        }

        private static Dictionary<string, object> ReadPrivacySensors()
        {
            var p = new Dictionary<string, object>();
            var micApps = ReadActiveConsentApps(@"SOFTWARE\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\microphone");
            var camApps = ReadActiveConsentApps(@"SOFTWARE\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\webcam");
            p["micActive"] = micApps.Count > 0;
            p["micApps"] = micApps;
            p["camActive"] = camApps.Count > 0;
            p["camApps"] = camApps;
            return p;
        }

        private static List<string> ReadActiveConsentApps(string baseSubKey)
        {
            var active = new List<string>();
            try
            {
                using (var root = Registry.CurrentUser.OpenSubKey(baseSubKey))
                {
                    if (root == null) return active;
                    string[] names = root.GetSubKeyNames();
                    for (int i = 0; i < names.Length; i++)
                    {
                        string subName = names[i];
                        if (string.Equals(subName, "NonPackaged", StringComparison.OrdinalIgnoreCase))
                        {
                            using (var np = root.OpenSubKey(subName))
                            {
                                if (np == null) continue;
                                string[] npNames = np.GetSubKeyNames();
                                for (int j = 0; j < npNames.Length; j++)
                                {
                                    using (var appKey = np.OpenSubKey(npNames[j]))
                                    {
                                        if (IsConsentKeyActive(appKey))
                                            active.Add(FormatConsentAppName(npNames[j]));
                                    }
                                }
                            }
                        }
                        else
                        {
                            using (var appKey = root.OpenSubKey(subName))
                            {
                                if (IsConsentKeyActive(appKey))
                                    active.Add(FormatConsentAppName(subName));
                            }
                        }
                    }
                }
            }
            catch
            {
            }
            return active;
        }

        private static bool IsConsentKeyActive(RegistryKey key)
        {
            if (key == null) return false;
            try
            {
                object startObj = key.GetValue("LastUsedTimeStart");
                object stopObj = key.GetValue("LastUsedTimeStop");
                if (startObj == null || stopObj == null) return false;
                long start = Convert.ToInt64(startObj);
                long stop = Convert.ToInt64(stopObj);
                return start > 0 && stop == 0;
            }
            catch
            {
                return false;
            }
        }

        private static string FormatConsentAppName(string raw)
        {
            if (string.IsNullOrEmpty(raw)) return "App";
            if (raw.IndexOf('#') >= 0)
            {
                int last = raw.LastIndexOf('#');
                if (last >= 0 && last < raw.Length - 1) raw = raw.Substring(last + 1);
            }
            if (raw.EndsWith(".exe", StringComparison.OrdinalIgnoreCase))
                raw = raw.Substring(0, raw.Length - 4);
            int under = raw.IndexOf('_');
            if (under > 0) raw = raw.Substring(0, under);
            int dot = raw.LastIndexOf('.');
            if (dot >= 0 && dot < raw.Length - 1) raw = raw.Substring(dot + 1);
            return raw;
        }

        private static double SampleCpuPercent()
        {
            ulong idle, kernel, user;
            if (!GetSystemTimes(out idle, out kernel, out user)) return 0.0;

            if (!_hasCpuSample)
            {
                _prevIdleTime = idle;
                _prevKernelTime = kernel;
                _prevUserTime = user;
                _hasCpuSample = true;
                return 0.0;
            }

            ulong idleDiff = idle - _prevIdleTime;
            ulong kernelDiff = kernel - _prevKernelTime;
            ulong userDiff = user - _prevUserTime;

            _prevIdleTime = idle;
            _prevKernelTime = kernel;
            _prevUserTime = user;

            ulong total = kernelDiff + userDiff;
            if (total == 0) return 0.0;
            double busy = (double)(total - idleDiff) * 100.0 / (double)total;
            return Math.Max(0.0, Math.Min(100.0, busy));
        }

        private static double[] SampleNetworkBytesPerSec()
        {
            long rx = 0;
            long tx = 0;
            try
            {
                var nics = NetworkInterface.GetAllNetworkInterfaces();
                for (int i = 0; i < nics.Length; i++)
                {
                    var nic = nics[i];
                    if (nic.OperationalStatus != OperationalStatus.Up) continue;
                    if (nic.NetworkInterfaceType == NetworkInterfaceType.Loopback ||
                        nic.NetworkInterfaceType == NetworkInterfaceType.Tunnel) continue;
                    var stats = nic.GetIPv4Statistics();
                    rx += stats.BytesReceived;
                    tx += stats.BytesSent;
                }
            }
            catch
            {
            }

            DateTime now = DateTime.UtcNow;
            if (_prevNetTime == DateTime.MinValue)
            {
                _prevBytesRx = rx;
                _prevBytesTx = tx;
                _prevNetTime = now;
                return new double[] { 0.0, 0.0 };
            }

            double dt = (now - _prevNetTime).TotalSeconds;
            if (dt <= 0.05) return new double[] { 0.0, 0.0 };

            double down = Math.Max(0.0, (rx - _prevBytesRx) / dt);
            double up = Math.Max(0.0, (tx - _prevBytesTx) / dt);
            _prevBytesRx = rx;
            _prevBytesTx = tx;
            _prevNetTime = now;
            return new double[] { down, up };
        }

        private static void RefreshAudioInterfaces(bool force)
        {
            if (!force && (DateTime.UtcNow - _lastAudioDeviceCheck).TotalSeconds < 2.0)
                return;
            _lastAudioDeviceCheck = DateTime.UtcNow;

            try
            {
                if (_deviceEnum == null)
                    _deviceEnum = (IMMDeviceEnumerator)new MMDeviceEnumerator();

                IMMDevice device;
                int hr = _deviceEnum.GetDefaultAudioEndpoint(EDataFlow.eRender, ERole.eMultimedia, out device);
                if (hr != 0 || device == null)
                {
                    _meterInfo = null;
                    _endpointVolume = null;
                    return;
                }

                object meterObj;
                Guid meterIid = typeof(IAudioMeterInformation).GUID;
                if (device.Activate(ref meterIid, 23, IntPtr.Zero, out meterObj) == 0)
                    _meterInfo = meterObj as IAudioMeterInformation;

                object volObj;
                Guid volIid = typeof(IAudioEndpointVolume).GUID;
                if (device.Activate(ref volIid, 23, IntPtr.Zero, out volObj) == 0)
                    _endpointVolume = volObj as IAudioEndpointVolume;
            }
            catch
            {
                _meterInfo = null;
                _endpointVolume = null;
            }
        }

        private static float GetAudioPeak()
        {
            try
            {
                if (_meterInfo == null) RefreshAudioInterfaces(true);
                if (_meterInfo == null) return 0f;
                float peak;
                int hr = _meterInfo.GetPeakValue(out peak);
                if (hr != 0)
                {
                    _meterInfo = null;
                    return 0f;
                }
                return Math.Max(0f, Math.Min(1f, peak));
            }
            catch
            {
                _meterInfo = null;
                return 0f;
            }
        }

        private static void GetMasterVolume(out float level, out bool muted)
        {
            level = -1f;
            muted = false;
            try
            {
                if (_endpointVolume == null) RefreshAudioInterfaces(true);
                if (_endpointVolume == null) return;
                _endpointVolume.GetMasterVolumeLevelScalar(out level);
                _endpointVolume.GetMute(out muted);
            }
            catch
            {
                _endpointVolume = null;
            }
        }

        private static void SetMasterVolume(float level)
        {
            try
            {
                if (_endpointVolume == null) RefreshAudioInterfaces(true);
                if (_endpointVolume == null) return;
                Guid ctx = Guid.Empty;
                _endpointVolume.SetMasterVolumeLevelScalar(level, ref ctx);
            }
            catch
            {
                _endpointVolume = null;
            }
        }

        private static void ToggleMasterMute()
        {
            try
            {
                if (_endpointVolume == null) RefreshAudioInterfaces(true);
                if (_endpointVolume == null) return;
                bool current;
                _endpointVolume.GetMute(out current);
                Guid ctx = Guid.Empty;
                _endpointVolume.SetMute(!current, ref ctx);
            }
            catch
            {
                _endpointVolume = null;
            }
        }

        private static void SendMediaKey(byte vk)
        {
            keybd_event(vk, 0, 0, UIntPtr.Zero);
            keybd_event(vk, 0, 2, UIntPtr.Zero);
        }

        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool GetSystemTimes(out ulong lpIdleTime, out ulong lpKernelTime, out ulong lpUserTime);

        [DllImport("kernel32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool GlobalMemoryStatusEx(ref MEMORYSTATUSEX lpBuffer);

        [DllImport("kernel32.dll")]
        private static extern bool GetSystemPowerStatus(out SYSTEM_POWER_STATUS lpSystemPowerStatus);

        [DllImport("user32.dll")]
        private static extern short GetAsyncKeyState(int vKey);

        [DllImport("user32.dll")]
        private static extern short GetKeyState(int nVirtKey);

        [DllImport("user32.dll")]
        private static extern uint GetClipboardSequenceNumber();

        private delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

        [DllImport("user32.dll")]
        private static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

        [DllImport("user32.dll")]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool IsWindowVisible(IntPtr hWnd);

        [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Auto)]
        private static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

        [StructLayout(LayoutKind.Sequential)]
        private struct RECT
        {
            public int Left;
            public int Top;
            public int Right;
            public int Bottom;
        }

        [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Auto)]
        private static extern IntPtr FindWindow(string lpClassName, string lpWindowName);

        [DllImport("user32.dll", CharSet = CharSet.Auto, SetLastError = true)]
        private static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

        [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Auto)]
        private static extern int GetWindowTextLength(IntPtr hWnd);

        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern uint SetThreadExecutionState(uint esFlags);

        [DllImport("user32.dll")]
        private static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

        [StructLayout(LayoutKind.Sequential)]
        private struct MEMORYSTATUSEX
        {
            public uint dwLength;
            public uint dwMemoryLoad;
            public ulong ullTotalPhys;
            public ulong ullAvailPhys;
            public ulong ullTotalPageFile;
            public ulong ullAvailPageFile;
            public ulong ullTotalVirtual;
            public ulong ullAvailVirtual;
            public ulong ullAvailExtendedVirtual;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct SYSTEM_POWER_STATUS
        {
            public byte ACLineStatus;
            public byte BatteryFlag;
            public byte BatteryLifePercent;
            public byte SystemStatusFlag;
            public uint BatteryLifeTime;
            public uint BatteryFullLifeTime;
        }

        private enum EDataFlow { eRender = 0, eCapture = 1, eAll = 2 }
        private enum ERole { eConsole = 0, eMultimedia = 1, eCommunications = 2 }

        [ComImport]
        [Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
        private class MMDeviceEnumerator { }

        [ComImport]
        [Guid("A95664D2-9614-4F35-A746-DE8DB63617E6")]
        [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IMMDeviceEnumerator
        {
            int EnumAudioEndpoints(EDataFlow dataFlow, uint dwStateMask, out IntPtr ppDevices);
            int GetDefaultAudioEndpoint(EDataFlow dataFlow, ERole role, out IMMDevice ppEndpoint);
            int GetDevice([MarshalAs(UnmanagedType.LPWStr)] string pwstrId, out IMMDevice ppDevice);
            int RegisterEndpointNotificationCallback(IntPtr pClient);
            int UnregisterEndpointNotificationCallback(IntPtr pClient);
        }

        [ComImport]
        [Guid("D666063F-1587-4E43-81F1-B948E807363F")]
        [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IMMDevice
        {
            int Activate(ref Guid iid, uint dwClsCtx, IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface);
            int OpenPropertyStore(uint stgmAccess, out IntPtr ppProperties);
            int GetId([MarshalAs(UnmanagedType.LPWStr)] out string ppstrId);
            int GetState(out uint pdwState);
        }

        [ComImport]
        [Guid("C02216F6-8C67-4B5B-9D00-D008E73E0064")]
        [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IAudioMeterInformation
        {
            int GetPeakValue(out float pfPeak);
            int GetMeteringChannelCount(out uint pnChannelCount);
            int GetChannelsPeakValues(uint u32ChannelCount, [Out] float[] afPeakValues);
            int QueryHardwareSupport(out uint pdwHardwareSupportMask);
        }

        [ComImport]
        [Guid("5CDF2C82-841E-4546-9722-0CF74078229A")]
        [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IAudioEndpointVolume
        {
            int RegisterControlChangeNotify(IntPtr pNotify);
            int UnregisterControlChangeNotify(IntPtr pNotify);
            int GetChannelCount(out uint pnChannelCount);
            int SetMasterVolumeLevel(float fLevelDB, ref Guid pguidEventContext);
            int SetMasterVolumeLevelScalar(float fLevel, ref Guid pguidEventContext);
            int GetMasterVolumeLevel(out float pfLevelDB);
            int GetMasterVolumeLevelScalar(out float pfLevel);
            int SetChannelVolumeLevel(uint nChannel, float fLevelDB, ref Guid pguidEventContext);
            int SetChannelVolumeLevelScalar(uint nChannel, float fLevel, ref Guid pguidEventContext);
            int GetChannelVolumeLevel(uint nChannel, out float pfLevelDB);
            int GetChannelVolumeLevelScalar(uint nChannel, out float pfLevel);
            int SetMute([MarshalAs(UnmanagedType.Bool)] bool bMute, ref Guid pguidEventContext);
            int GetMute([MarshalAs(UnmanagedType.Bool)] out bool pbMute);
            int GetVolumeStepInfo(out uint pnStep, out uint pnStepCount);
            int VolumeStepUp(ref Guid pguidEventContext);
            int VolumeStepDown(ref Guid pguidEventContext);
            int QueryHardwareSupport(out uint pdwHardwareSupportMask);
            int GetVolumeRange(out float pflVolumeMindB, out float pflVolumeMaxdB, out float pflVolumeIncrementdB);
        }
    }
}
