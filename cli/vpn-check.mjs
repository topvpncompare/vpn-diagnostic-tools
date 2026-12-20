#!/usr/bin/env node
/**
 * vpn-check: a zero-dependency look at your current VPN exit.
 * MIT License, Copyright (c) 2026 TopVPNCompare
 *
 * Usage: node cli/vpn-check.mjs   (Node.js 18 or newer)
 */
import { isIPv4, isIPv6 } from 'node:net';
import { performance } from 'node:perf_hooks';

const TIMEOUT_MS = 6000;
const SAMPLES = 5;

// Each hostname resolves to a single address family, so the reply shows the
// exit IP used for that family. The second URL is a fallback.
const IP_SOURCES = {
  IPv4: { valid: isIPv4, urls: ['https://api4.ipify.org', 'https://ipv4.icanhazip.com'] },
  IPv6: { valid: isIPv6, urls: ['https://api6.ipify.org', 'https://ipv6.icanhazip.com'] },
};

const LATENCY_TARGETS = [
  { name: 'Cloudflare', url: 'https://www.cloudflare.com/cdn-cgi/trace' },
  { name: 'Google', url: 'https://www.google.com/generate_204' },
];

const LINKS = [
  ['IP / IPv6 / WebRTC / CAPTCHA check', 'https://topvpncompare.com/tools/vpn-leak-captcha-checker/'],
  ['VPN speed-drop test', 'https://topvpncompare.com/tools/vpn-speed-drop-test/'],
  ['Streaming region finder', 'https://topvpncompare.com/tools/where-to-watch-finder/'],
];

const HELP = `vpn-check: show your public exit IPs and basic HTTP latency

Usage: node cli/vpn-check.mjs [--help]

Contacts ipify.org (or icanhazip.com as a fallback), cloudflare.com and
google.com. Nothing is stored, and nothing is sent to topvpncompare.com.`;

async function get(url) {
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) });
  const body = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return body;
}

async function exitIp({ valid, urls }) {
  for (const url of urls) {
    try {
      const ip = (await get(url)).trim();
      if (valid(ip)) return ip;
    } catch {
      // Unreachable or timed out: try the next source.
    }
  }
  return null;
}

async function latency({ name, url }) {
  // The first request also pays for DNS, TCP and TLS setup, so leave it out.
  await get(url).catch(() => {});

  const times = [];
  for (let i = 0; i < SAMPLES; i++) {
    const start = performance.now();
    try {
      await get(url);
      times.push(performance.now() - start);
    } catch {
      // Counted as a failed request below.
    }
  }
  times.sort((a, b) => a - b);
  return {
    name,
    failed: SAMPLES - times.length,
    median: times.length ? times[Math.floor(times.length / 2)] : null,
    min: times[0],
    max: times[times.length - 1],
  };
}

function formatLatency({ name, failed, median, min, max }) {
  const label = `  ${name.padEnd(12)}`;
  if (median === null) return `${label}unreachable`;
  const range = `(${min.toFixed(0)}-${max.toFixed(0)} ms)`;
  return `${label}${median.toFixed(0)} ms median ${range}, ${failed}/${SAMPLES} requests failed`;
}

async function main() {
  console.log('Checking your connection...\n');

  const [ipv4, ipv6] = await Promise.all([exitIp(IP_SOURCES.IPv4), exitIp(IP_SOURCES.IPv6)]);

  console.log('Public exit IP');
  console.log(`  IPv4        ${ipv4 ?? 'not detected'}`);
  console.log(`  IPv6        ${ipv6 ?? 'not detected'}`);

  if (ipv4 || ipv6) {
    console.log('\n  Run this with your VPN off, then on. Every address shown should change');
    console.log('  or disappear. One that stays the same is bypassing the VPN.');
  } else {
    console.log('\n  No public IP found. Check your connection or VPN kill switch.');
    process.exitCode = 1;
  }

  // One target at a time, so the measurements do not compete with each other.
  console.log('\nHTTP latency');
  for (const target of LATENCY_TARGETS) console.log(formatLatency(await latency(target)));

  console.log('\nWebRTC leaks, CAPTCHA risk and speed loss need a browser. Run the full tests here:');
  for (const [label, url] of LINKS) console.log(`  ${label}\n    ${url}`);
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(HELP);
} else {
  await main();
}
