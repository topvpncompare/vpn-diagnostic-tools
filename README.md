# VPN Diagnostic & Streaming Region Utilities (1-Click Bookmarklet + CLI)

Check whether your VPN leaks, see how much speed and ping it costs you, and find which countries stream a movie or show. There is no app or browser extension to install, and nothing here has dependencies.

This repository contains:

- **A bookmarklet** that looks up the movie or show on the page you are viewing.
- **A command-line script** that shows your public exit IPs and basic HTTP latency.

## Free online tools

| Tool | What it tells you |
| --- | --- |
| [VPN Leak & CAPTCHA Checker](https://topvpncompare.com/tools/vpn-leak-captcha-checker/) | Whether your real IP shows through WebRTC or IPv6, and how likely your connection is to trigger CAPTCHAs |
| [VPN Speed Loss Calculator](https://topvpncompare.com/tools/vpn-speed-drop-test/) | Download, upload, ping and jitter with the VPN off and on, side by side |
| [Netflix Region Finder](https://topvpncompare.com/tools/where-to-watch-finder/) | Which countries stream a title, on Netflix and other major services |

All three run in your browser without a sign-up.

## Install the bookmarklet

### Drag and drop (desktop)

1. Download this repository (**Code > Download ZIP**) and unzip it, or clone it:

   ```sh
   git clone https://github.com/topvpncompare/vpn-diagnostic-tools.git
   ```

2. Open `bookmarklet/install.html` in your browser. GitHub only shows the file's source, so open your local copy.
3. Show your bookmarks bar with `Ctrl+Shift+B`, or `Cmd+Shift+B` on a Mac.
4. Drag the **Check Streaming Country** button onto the bar.

### Copy and paste (any device)

Bookmark any page, edit the bookmark, and replace its address with this code:

```text
javascript:(function(){var u='https://topvpncompare.com/tools/where-to-watch-finder/?q=';function c(text){return String(text||'').replace(/[\u200e\u200f]/g,'').replace(/\s+/g,' ').trim()}function p(title){return c(title).replace(/^\(\d+\) /,'').replace(/^Prime Video: /i,'').replace(/^Watch (.+ [-|\u2013\u2014] (?:Netflix|Prime Video|Disney\+|Hulu|HBO Max|Apple TV|Paramount\+|Peacock))/i,'$1').replace(/ directed by .+Letterboxd$/i,'').replace(/ streaming: where to watch.*$/i,'').replace(/ [-|\u2013\u2014\u2022\u00b7] (?:IMDb|Netflix(?: Official Site)?|Prime Video|Disney\+|Hulu|HBO Max|Apple TV\+?|Paramount\+|Peacock|Rotten Tomatoes|Metacritic|Letterboxd|JustWatch|Wikipedia|Trakt|TV Guide|The Movie Database(?: \(TMDB\))?)$/i,'').replace(/ \((?:[^()]*\d{4}[^()]*|(?:film|movie|TV series|miniseries))\)$/i,'').trim()}var q=c(window.getSelection&&window.getSelection())||p(document.title);if(!q) q=c(window.prompt('Which movie or show?'));if(q) window.open(u+encodeURIComponent(q.slice(0,150).trim()),'_blank','noopener')})();
```

### Use it

1. Highlight a movie or show title on any page. If you highlight nothing, the bookmarklet uses the page title and removes endings such as ` - IMDb` and ` | Netflix`.
2. Click **Check Streaming Country**.
3. The region finder opens in a new tab, with the title in its address as `?q=`. If the search box is empty, type the title there and pick it from the list.

Some sites block bookmarklets with a strict security policy. If nothing happens, open the [region finder](https://topvpncompare.com/tools/where-to-watch-finder/) directly.

The readable source is in [`bookmarklet/netflix-region-finder.js`](bookmarklet/netflix-region-finder.js).

## Run the CLI

You need [Node.js](https://nodejs.org/) 18 or newer. There is no `npm install` step.

```sh
git clone https://github.com/topvpncompare/vpn-diagnostic-tools.git
cd vpn-diagnostic-tools
node cli/vpn-check.mjs
```

Example output, with a placeholder IP address:

```text
Public exit IP
  IPv4        203.0.113.24
  IPv6        not detected

HTTP latency
  Cloudflare  151 ms median (147-228 ms), 0/5 requests failed
  Google      20 ms median (19-23 ms), 0/5 requests failed
```

### Check for an IP leak

1. Disconnect your VPN, run the script, and note the addresses.
2. Connect your VPN and run it again.
3. Compare the two. Every address should change or disappear. One that stays the same is bypassing the VPN.

### What it does not cover

- **WebRTC leaks and CAPTCHA risk** depend on your browser. Use the [leak checker](https://topvpncompare.com/tools/vpn-leak-captcha-checker/).
- **DNS leaks** are not tested by this script.
- **Latency is HTTP round-trip time**, not ICMP ping, so expect it to be higher than `ping` reports. For download and upload loss, use the [speed calculator](https://topvpncompare.com/tools/vpn-speed-drop-test/).

## Privacy

- **Bookmarklet:** runs only when you click it. The highlighted text or page title goes to topvpncompare.com in the address it opens.
- **CLI:** contacts ipify.org (or icanhazip.com as a fallback), cloudflare.com and google.com, which see your IP address as any website does. It stores nothing and sends nothing to topvpncompare.com.

## About

Maintained by [TopVPNCompare](https://topvpncompare.com/), a VPN review site that earns commission from some links on its pages. See the [affiliate disclosure](https://topvpncompare.com/affiliate-disclosure/).

## License

[MIT](LICENSE)
