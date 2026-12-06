const os = require('os');
const QRCode = require('qrcode');

const VIRTUAL_NAME_REGEX =
  /vethernet|wsl|hyper-v|virtual|vmware|vbox|docker|tailscale|zerotier|hamachi|wireguard|loopback|tap-|tun|local area connection\*/i;

function scoreInterface(name, address) {
  let score = 0;
  if (/wi-?fi|wlan|wireless/i.test(name)) score += 120;
  else if (/^ethernet/i.test(name)) score += 90;
  else if (/lan|local area/i.test(name) && !/\*/.test(name)) score += 60;

  if (VIRTUAL_NAME_REGEX.test(name)) score -= 220;

  if (address.startsWith('192.168.')) score += 50;
  else if (address.startsWith('10.')) score += 40;
  else if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(address)) score += 20;
  else if (address.startsWith('169.254.')) score -= 300;

  return score;
}

function getNetworkInterfaces() {
  const ifaces = os.networkInterfaces();
  const candidates = [];

  for (const [name, entries] of Object.entries(ifaces)) {
    if (!entries) continue;
    for (const entry of entries) {
      if (entry.family !== 'IPv4' || entry.internal) continue;
      const score = scoreInterface(name, entry.address);
      const isVirtual = VIRTUAL_NAME_REGEX.test(name) || entry.address.startsWith('169.254.');
      const kind = /wi-?fi|wlan|wireless/i.test(name)
        ? 'Wi-Fi'
        : isVirtual
          ? 'Virtual / Other'
          : 'Ethernet / LAN';

      candidates.push({
        name,
        address: entry.address,
        netmask: entry.netmask,
        kind,
        isVirtual,
        score,
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return candidates;
}

function pickBestInterface(preferredIp = 'auto') {
  const list = getNetworkInterfaces();
  if (list.length === 0) {
    return {
      selected: { name: 'Localhost', address: '127.0.0.1', kind: 'Loopback', isVirtual: false, score: 0 },
      all: [],
    };
  }
  if (preferredIp && preferredIp !== 'auto') {
    const match = list.find((item) => item.address === preferredIp);
    if (match) return { selected: match, all: list };
  }
  return { selected: list[0], all: list };
}

async function generateQrSvgAndDataUrl(url) {
  const [svg, dataUrl] = await Promise.all([
    QRCode.toString(url, {
      type: 'svg',
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#0b0e14', light: '#ffffff' },
    }),
    QRCode.toDataURL(url, {
      margin: 1,
      width: 240,
      errorCorrectionLevel: 'M',
      color: { dark: '#0b0e14', light: '#ffffff' },
    }),
  ]);
  return { svg, dataUrl };
}

module.exports = {
  getNetworkInterfaces,
  pickBestInterface,
  generateQrSvgAndDataUrl,
};
