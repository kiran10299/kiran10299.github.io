/* Shared Executive A4 Report & Portfolio Packet Engine for Kiran Shivakumar */
(function (root) {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function statusClass(val) {
    var v = String(val || '').toUpperCase();
    if (/(PASS|SAFE|ARMED|CLOSED|ZONE A|NOMINAL|OK|1 \(TRUE\)|READY)/.test(v)) return 'st-pass';
    if (/(FAIL|ABORT|TRIP|ZONE D|ARC|BLOWN|BYPASS|TIMEOUT|ERR)/.test(v)) return 'st-fail';
    if (/(WARN|ZONE B|ZONE C|BLEED|PRECHARGE|RUNNING)/.test(v)) return 'st-warn';
    return 'st-info';
  }

  function verdictBannerStyle(verdictKind) {
    var k = String(verdictKind || 'info').toLowerCase();
    if (k === 'pass') return { bg: '#ecfdf5', bd: '#10b981', fg: '#047857' };
    if (k === 'fail') return { bg: '#fff1f2', bd: '#e11d48', fg: '#be123c' };
    if (k === 'warn') return { bg: '#fffbeb', bd: '#d97706', fg: '#b45309' };
    return { bg: '#eff6ff', bd: '#0284c7', fg: '#0369a1' };
  }

  function buildA4Certificate(cfg) {
    var c = cfg || {};
    var vb = verdictBannerStyle(c.verdictKind || 'info');
    var ts = c.timestamp || new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    var metaHtml = (c.meta || [])
      .slice(0, 4)
      .map(function (m) {
        return '<div class="m-cell"><small>' + esc(m.label) + '</small><b>' + esc(m.value) + '</b></div>';
      })
      .join('');

    var kpiHtml = (c.kpis && c.kpis.length)
      ? '<div class="kpi-row">' +
        c.kpis
          .map(function (k) {
            return '<div class="kpi-tile"><small>' + esc(k.label) + '</small><b>' + esc(k.value) + '</b></div>';
          })
          .join('') +
        '</div>'
      : '';

    var imgHtml = (c.images && c.images.length)
      ? '<h2 class="sec-h">Captured Evidence &amp; Signal Snapshot</h2><div class="fig-grid">' +
        c.images
          .map(function (im) {
            return (
              '<figure class="fig-card"><img src="' +
              esc(im.dataUrl) +
              '" alt="' +
              esc(im.caption || 'Captured Visual') +
              '"><figcaption>' +
              esc(im.caption || '') +
              '</figcaption></figure>'
            );
          })
          .join('') +
        '</div>'
      : '';

    var tblHtml = '';
    if (c.table && c.table.rows && c.table.rows.length) {
      var ths = (c.table.headers || [])
        .map(function (h) {
          return '<th>' + esc(h) + '</th>';
        })
        .join('');
      var trs = c.table.rows
        .map(function (r) {
          var tds = r
            .map(function (cell, idx) {
              if (idx === r.length - 1 && c.table.styleLastCol) {
                return '<td><span class="st-pill ' + statusClass(cell) + '">' + esc(cell) + '</span></td>';
              }
              return '<td>' + esc(cell) + '</td>';
            })
            .join('');
          return '<tr>' + tds + '</tr>';
        })
        .join('');
      tblHtml =
        '<h2 class="sec-h">' +
        esc(c.table.title || 'Telemetry & Verification Log') +
        '</h2><table class="data-tbl"><thead><tr>' +
        ths +
        '</tr></thead><tbody>' +
        trs +
        '</tbody></table>';
    }

    var notesHtml = c.notes
      ? '<div class="notes-box"><small>' +
        esc(c.notesTitle || 'Engineering Assessment') +
        '</small><p>' +
        esc(c.notes) +
        '</p></div>'
      : '';

    var liveUrl = c.liveUrl || 'https://kiran10299.github.io/';
    return (
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' +
      esc(c.docRef || 'KS-CERT') +
      ' — ' +
      esc(c.title || 'Engineering Certificate') +
      '</title>\n<style>\n' +
      '@page{size:A4 portrait;margin:10mm 11mm}\n' +
      '*{margin:0;padding:0;box-sizing:border-box}\n' +
      'body{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#0f172a;background:#e2e8f0;line-height:1.4;font-size:9pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n' +
      '.topbar{position:sticky;top:0;z-index:20;background:#0f172a;color:#f8fafc;padding:10px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:2px solid #0284c7}\n' +
      '.topbar-t{font-weight:700;font-size:13px}\n.topbar-btns{display:flex;gap:8px;flex-wrap:wrap}\n' +
      '.tb-btn{padding:6px 13px;border-radius:7px;border:1px solid rgba(148,163,184,.35);background:rgba(255,255,255,.1);color:#fff;font-size:12px;font-weight:600;cursor:pointer;text-decoration:none}\n' +
      '.tb-btn.pri{background:linear-gradient(135deg,#0284c7,#4f46e5);border-color:transparent}\n' +
      '.sheet{width:210mm;min-height:276mm;margin:8mm auto;background:#fff;box-shadow:0 16px 42px -12px rgba(15,23,42,.3);overflow:hidden}\n' +
      '.hdr{background:linear-gradient(135deg,#0f172a,#172554 70%,#1e1b4b);color:#fff;padding:7mm 10mm 5.5mm;border-bottom:3px solid #0284c7;display:flex;justify-content:space-between;align-items:flex-end;gap:8mm}\n' +
      '.hdr-ref{font-family:"JetBrains Mono",Consolas,monospace;font-size:7.3pt;font-weight:700;color:#38bdf8;letter-spacing:.9px;text-transform:uppercase;margin-bottom:1mm}\n' +
      '.hdr h1{font-size:16.2pt;font-weight:700;line-height:1.12;color:#fff}\n' +
      '.hdr-sub{font-size:8.4pt;color:#cbd5e1;margin-top:1.2mm;max-width:128mm}\n' +
      '.hdr-author{text-align:right;font-size:7.4pt;color:#cbd5e1;flex-shrink:0}\n' +
      '.hdr-author b{display:block;color:#fff;font-size:8.4pt}\n' +
      '.meta-strip{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:1px solid #cbd5e1;background:#f8fafc}\n' +
      '.m-cell{padding:2.4mm 3.4mm;border-right:1px solid #cbd5e1}\n.m-cell:last-child{border-right:none}\n' +
      '.m-cell small{display:block;font-family:"JetBrains Mono",Consolas,monospace;font-size:6.3pt;font-weight:700;color:#64748b;text-transform:uppercase}\n' +
      '.m-cell b{display:block;font-size:8.1pt;color:#0f172a;margin-top:.4mm;word-break:break-word}\n' +
      '.verdict-bar{margin:4mm 10mm 0;padding:2.6mm 3.6mm;border-radius:1.8mm;border:1px solid ' +
      vb.bd +
      ';border-left:4px solid ' +
      vb.bd +
      ';background:' +
      vb.bg +
      ';display:flex;justify-content:space-between;align-items:center;gap:4mm}\n' +
      '.verdict-bar b{font-size:9.6pt;color:' +
      vb.fg +
      '}\n.verdict-bar span{font-family:"JetBrains Mono",Consolas,monospace;font-size:7.4pt;color:#334155}\n' +
      '.body{padding:4.5mm 10mm 6.5mm}\n' +
      '.kpi-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(32mm,1fr));gap:2.5mm;margin-bottom:3.6mm}\n' +
      '.kpi-tile{border:1px solid #cbd5e1;border-top:2px solid #0284c7;border-radius:1.6mm;padding:2mm 2.6mm;background:#f8fafc}\n' +
      '.kpi-tile small{display:block;font-family:"JetBrains Mono",Consolas,monospace;font-size:6.4pt;color:#64748b;text-transform:uppercase}\n' +
      '.kpi-tile b{display:block;font-size:10pt;color:#0f172a;margin-top:.4mm}\n' +
      '.sec-h{font-size:8.8pt;font-weight:700;letter-spacing:.75px;text-transform:uppercase;color:#0f172a;display:flex;align-items:center;gap:2.4mm;margin:3.4mm 0 2mm}\n' +
      '.sec-h::before{content:"";width:3px;height:3.1mm;background:linear-gradient(180deg,#0284c7,#4f46e5)}\n' +
      '.sec-h::after{content:"";flex:1;height:1px;background:#cbd5e1}\n' +
      '.fig-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(75mm,1fr));gap:3mm;margin-bottom:3.5mm}\n' +
      '.fig-card{border:1px solid #cbd5e1;border-radius:1.8mm;padding:2mm;background:#f8fafc;text-align:center}\n' +
      '.fig-card img{max-width:100%;max-height:58mm;border-radius:1mm;display:block;margin:0 auto;background:#070b16}\n' +
      '.fig-card figcaption{font-family:"JetBrains Mono",Consolas,monospace;font-size:6.8pt;color:#475569;margin-top:1.4mm}\n' +
      '.data-tbl{width:100%;border-collapse:collapse;border:1px solid #cbd5e1;margin-bottom:3.5mm;font-size:7.8pt}\n' +
      '.data-tbl th{background:#f1f5f9;text-align:left;padding:1.7mm 2.3mm;font-size:7pt;text-transform:uppercase;color:#0f172a;border-bottom:1px solid #cbd5e1}\n' +
      '.data-tbl td{padding:1.55mm 2.3mm;border-bottom:1px solid #e2e8f0;color:#334155;vertical-align:middle}\n' +
      '.data-tbl tr:last-child td{border-bottom:none}\n' +
      '.st-pill{display:inline-block;padding:.35mm 1.7mm;border-radius:1mm;font-family:"JetBrains Mono",Consolas,monospace;font-size:6.7pt;font-weight:700}\n' +
      '.st-pass{background:#d1fae5;color:#047857}\n.st-fail{background:#ffe4e6;color:#be123c}\n.st-warn{background:#fef3c7;color:#b45309}\n.st-info{background:#e0f2fe;color:#0369a1}\n' +
      '.notes-box{border:1px solid #cbd5e1;border-left:3px solid #4f46e5;background:#f8fafc;border-radius:1.8mm;padding:2.5mm 3.2mm;margin-top:1mm}\n' +
      '.notes-box small{display:block;font-family:"JetBrains Mono",Consolas,monospace;font-size:6.7pt;font-weight:700;color:#4338ca;text-transform:uppercase;margin-bottom:.6mm}\n' +
      '.notes-box p{font-size:8.1pt;color:#334155;line-height:1.4}\n' +
      '.doc-foot{margin-top:4mm;padding-top:2.2mm;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-family:"JetBrains Mono",Consolas,monospace;font-size:6.8pt;color:#64748b}\n' +
      '.doc-foot a{color:#0369a1;text-decoration:none;font-weight:600}\n' +
      '@media print{body{background:#fff}.topbar{display:none!important}.sheet{margin:0;box-shadow:none;width:100%;min-height:auto}}\n' +
      '</style>\n</head>\n<body>\n' +
      '<div class="topbar"><div class="topbar-t">' +
      esc(c.docRef || 'KS-CERT') +
      ' · ' +
      esc(c.title || 'Engineering Report') +
      '</div><div class="topbar-btns">' +
      '<a class="tb-btn" href="' +
      esc(liveUrl) +
      '" target="_blank">Open Interactive Lab</a>' +
      '<button type="button" class="tb-btn pri" onclick="window.print()">Print / Save PDF</button>' +
      '<button type="button" class="tb-btn" onclick="window.close()">Close</button></div></div>\n' +
      '<article class="sheet">\n' +
      '<header class="hdr"><div><div class="hdr-ref">' +
      esc(c.docRef || 'ENGINEERING CERTIFICATE') +
      ' · ' +
      esc(ts) +
      '</div><h1>' +
      esc(c.title || 'Engineering Report') +
      '</h1><div class="hdr-sub">' +
      esc(c.subtitle || '') +
      '</div></div><div class="hdr-author"><b>Kiran Shivakumar</b>Application Engineer · Bengaluru<br>kiran10299@gmail.com<br>kiran10299.github.io</div></header>\n' +
      '<div class="meta-strip">' +
      metaHtml +
      '</div>\n' +
      '<div class="verdict-bar"><b>VERDICT: ' +
      esc(c.verdict || 'VERIFIED') +
      '</b><span>' +
      esc(c.verdictSub || '') +
      '</span></div>\n' +
      '<div class="body">' +
      kpiHtml +
      imgHtml +
      tblHtml +
      notesHtml +
      '<div class="doc-foot"><span>Zero-Backend Client-Side Certificate · Kiran Shivakumar ATE &amp; AI Suite</span><span>Workbench: <a href="' +
      esc(liveUrl) +
      '" target="_blank">' +
      esc(liveUrl) +
      '</a></span></div></div>\n</article>\n</body>\n</html>'
    );
  }

  function splitNodeLbl(txt) {
    var w = String(txt || '').split(/\s+/);
    if (w.length <= 2) return [txt, ''];
    var mid = Math.ceil(w.length / 2);
    return [w.slice(0, mid).join(' '), w.slice(mid).join(' ')];
  }

  function buildPacketSvg(flow) {
    var list = flow || [];
    var nodes = list
      .map(function (step, idx) {
        var x = 6 + idx * 152;
        var lines = splitNodeLbl(step);
        var arrow =
          idx < list.length - 1
            ? '<path class="arch-wire" d="M' +
              (x + 136) +
              ' 58 L' +
              (x + 150) +
              ' 58 M' +
              (x + 144) +
              ' 52 L' +
              (x + 151) +
              ' 58 L' +
              (x + 144) +
              ' 64"/>'
            : '';
        return (
          '<g><rect class="arch-node-rect" x="' +
          x +
          '" y="12" width="136" height="88" rx="10"/>' +
          '<rect class="arch-node-bar" x="' +
          x +
          '" y="12" width="136" height="5" rx="3"/>' +
          '<text class="arch-node-step" x="' +
          (x + 11) +
          '" y="35">STAGE 0' +
          (idx + 1) +
          '</text>' +
          '<text class="arch-node-lbl" x="' +
          (x + 11) +
          '" y="57">' +
          esc(lines[0]) +
          (lines[1] ? '<tspan x="' + (x + 11) + '" dy="16">' + esc(lines[1]) + '</tspan>' : '') +
          '</text></g>' +
          arrow
        );
      })
      .join('');
    return '<svg class="arch-svg" viewBox="0 0 760 114" role="img" aria-label="Signal Flow Diagram">' + nodes + '</svg>';
  }

  function buildExecutivePacket(projects, trackLabel) {
    var list = (projects || []).slice(0, 4);
    var yrs = Math.floor((Date.now() - new Date(2021, 8, 1).getTime()) / (365.25 * 864e5)) + '+';
    var pagesHtml = list
      .map(function (p, i) {
        var stageRows = (p.archFlow || [])
          .map(function (st, idx) {
            return (
              '<tr><td class="st-num">STAGE 0' +
              (idx + 1) +
              '</td><td class="st-name">' +
              esc(st) +
              '</td><td>' +
              esc((p.archNotes || [])[idx] || '') +
              '</td></tr>'
            );
          })
          .join('');
        var protoTags = (p.protocols || [])
          .map(function (x) {
            return '<span class="bom-tag bus">' + esc(x) + '</span>';
          })
          .join('');
        var hwTags = (p.hw || [])
          .map(function (x) {
            return '<span class="bom-tag hw">' + esc(x) + '</span>';
          })
          .join('');
        return (
          '<section class="sheet">' +
          '<header class="hdr"><div><div class="hdr-ref">ARCHITECTURE CASE STUDY · ' +
          esc(p.id || 'ARCH') +
          ' (BRIEF ' +
          (i + 1) +
          ' OF ' +
          list.length +
          ')</div><h1>' +
          esc(p.title) +
          '</h1><div class="hdr-sub">' +
          esc(p.desc) +
          '</div></div><div class="hdr-author"><b>' +
          esc(p.client) +
          '</b>' +
          esc(p.domain || 'Industrial ATE') +
          '<br>' +
          esc(p.role || 'Systems Engineer') +
          '</div></header>' +
          '<div class="body">' +
          '<div class="par-row">' +
          '<div class="par-card p"><h4>Problem</h4><p>' +
          esc(p.problem || '') +
          '</p></div>' +
          '<div class="par-card a"><h4>Approach</h4><p>' +
          esc(p.approach || '') +
          '</p></div>' +
          '<div class="par-card r"><h4>Outcome</h4><p>' +
          esc(p.result || '') +
          '</p></div></div>' +
          '<h2 class="sec-h">5-Stage System Signal Flow</h2><div class="svg-box">' +
          buildPacketSvg(p.archFlow) +
          '</div>' +
          '<h2 class="sec-h">Deterministic Signal Flow Specification</h2><table class="stage-tbl"><thead><tr><th>Stage</th><th>Subsystem Block</th><th>Operation</th></tr></thead><tbody>' +
          stageRows +
          '</tbody></table>' +
          '<div class="bom-grid"><div class="bom-box"><h5>Protocols &amp; Buses</h5><div class="bom-tags">' +
          protoTags +
          '</div></div><div class="bom-box"><h5>Hardware &amp; Stack</h5><div class="bom-tags">' +
          hwTags +
          '</div></div></div>' +
          '<div class="hi-box"><small>Architectural Highlight · Live Lab: kiran10299.github.io/' +
          esc(p.labUrl || 'labs.html') +
          '</small><p>' +
          esc(p.highlights || '') +
          '</p></div>' +
          '</div></section>'
        );
      })
      .join('');

    return (
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Kiran Shivakumar — Executive Portfolio Dossier (' +
      esc(trackLabel || 'Full Stack') +
      ')</title>\n<style>\n' +
      '@page{size:A4 portrait;margin:9mm 10mm}\n' +
      '*{margin:0;padding:0;box-sizing:border-box}\n' +
      'body{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#0f172a;background:#cbd5e1;line-height:1.4;font-size:8.9pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n' +
      '.topbar{position:sticky;top:0;z-index:20;background:#0f172a;color:#f8fafc;padding:10px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:2px solid #0284c7}\n' +
      '.topbar-t{font-weight:700;font-size:13px}\n.topbar-btns{display:flex;gap:8px;flex-wrap:wrap}\n' +
      '.tb-btn{padding:6px 13px;border-radius:7px;border:1px solid rgba(148,163,184,.35);background:rgba(255,255,255,.1);color:#fff;font-size:12px;font-weight:600;cursor:pointer;text-decoration:none}\n' +
      '.tb-btn.pri{background:linear-gradient(135deg,#0284c7,#4f46e5);border-color:transparent}\n' +
      '.sheet{width:210mm;min-height:277mm;margin:8mm auto;background:#fff;box-shadow:0 16px 42px -12px rgba(15,23,42,.3);overflow:hidden;page-break-after:always}\n' +
      '.sheet:last-of-type{page-break-after:auto}\n' +
      '.hdr{background:linear-gradient(135deg,#0f172a,#172554 70%,#1e1b4b);color:#fff;padding:7.5mm 10mm 6mm;border-bottom:3px solid #0284c7;display:flex;justify-content:space-between;align-items:flex-end;gap:8mm}\n' +
      '.hdr-ref{font-family:"JetBrains Mono",Consolas,monospace;font-size:7.3pt;font-weight:700;color:#38bdf8;letter-spacing:.9px;text-transform:uppercase;margin-bottom:1.1mm}\n' +
      '.hdr h1{font-size:18pt;font-weight:700;line-height:1.12;color:#fff}\n' +
      '.hdr-sub{font-size:8.6pt;color:#cbd5e1;margin-top:1.3mm;max-width:130mm}\n' +
      '.hdr-author{text-align:right;font-size:7.5pt;color:#cbd5e1;flex-shrink:0}\n' +
      '.hdr-author b{display:block;color:#fff;font-size:8.6pt}\n' +
      '.body{padding:5.5mm 10mm 7mm}\n' +
      '.sec-h{font-size:9pt;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:#0f172a;display:flex;align-items:center;gap:2.5mm;margin:3.8mm 0 2mm}\n' +
      '.sec-h:first-child{margin-top:0}\n' +
      '.sec-h::before{content:"";width:3px;height:3.2mm;background:linear-gradient(180deg,#0284c7,#4f46e5)}\n' +
      '.sec-h::after{content:"";flex:1;height:1px;background:#cbd5e1}\n' +
      '.kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:2.8mm;margin:3.5mm 0}\n' +
      '.kpi{border:1px solid #cbd5e1;border-top:2.5px solid #0284c7;border-radius:1.8mm;padding:2.4mm;background:#f8fafc;text-align:center}\n' +
      '.kpi b{display:block;font-size:13pt;color:#0f172a}\n.kpi small{font-size:6.8pt;color:#64748b;text-transform:uppercase;font-weight:600}\n' +
      '.bench-list{display:grid;grid-template-columns:1fr 1fr;gap:2.8mm;margin-bottom:4mm}\n' +
      '.bench-item{border:1px solid #cbd5e1;border-left:3px solid #059669;border-radius:1.8mm;padding:2.5mm 3mm;background:#f0fdf4}\n' +
      '.bench-item b{display:block;font-size:8.6pt;color:#064e3b}\n.bench-item small{font-size:7.6pt;color:#334155}\n' +
      '.par-row{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-bottom:3mm}\n' +
      '.par-card{border:1px solid #e2e8f0;border-top:2.5px solid #0284c7;border-radius:1.8mm;padding:2.5mm 2.8mm;background:#f8fafc}\n' +
      '.par-card.p{border-top-color:#e11d48}.par-card.r{border-top-color:#059669}\n' +
      '.par-card h4{font-family:"JetBrains Mono",Consolas,monospace;font-size:7.1pt;text-transform:uppercase;margin-bottom:1mm}\n' +
      '.par-card.p h4{color:#be123c}.par-card.a h4{color:#0369a1}.par-card.r h4{color:#047857}\n' +
      '.par-card p{font-size:8pt;color:#334155;line-height:1.36}\n' +
      '.svg-box{border:1px solid #cbd5e1;border-radius:2mm;padding:2.2mm;background:#f8fafc;margin-bottom:3mm}\n' +
      '.arch-svg{width:100%;height:auto;display:block}\n' +
      '.arch-node-rect{fill:#fff;stroke:#0284c7;stroke-width:1.4}\n.arch-node-bar{fill:#0284c7}\n' +
      '.arch-node-step{font-family:"JetBrains Mono",Consolas,monospace;font-size:9.5px;fill:#0369a1;font-weight:700}\n' +
      '.arch-node-lbl{font-family:Inter,sans-serif;font-size:11px;fill:#0f172a;font-weight:600}\n' +
      '.arch-wire{stroke:#4f46e5;stroke-width:1.8;fill:none}\n' +
      '.stage-tbl{width:100%;border-collapse:collapse;border:1px solid #cbd5e1;margin-bottom:3mm;font-size:7.8pt}\n' +
      '.stage-tbl th{background:#f1f5f9;text-align:left;padding:1.6mm 2.3mm;font-size:7pt;text-transform:uppercase;border-bottom:1px solid #cbd5e1}\n' +
      '.stage-tbl td{padding:1.5mm 2.3mm;border-bottom:1px solid #e2e8f0;color:#334155;vertical-align:top}\n' +
      '.st-num{width:20mm;font-family:"JetBrains Mono",Consolas,monospace;font-weight:700;color:#0369a1;white-space:nowrap}\n' +
      '.st-name{width:42mm;font-weight:700;color:#0f172a}\n' +
      '.bom-grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin-bottom:3mm}\n' +
      '.bom-box{border:1px solid #cbd5e1;border-radius:1.8mm;padding:2.4mm 2.8mm;background:#fff}\n' +
      '.bom-box h5{font-family:"JetBrains Mono",Consolas,monospace;font-size:6.9pt;color:#4f46e5;text-transform:uppercase;margin-bottom:1.2mm}\n' +
      '.bom-tags{display:flex;flex-wrap:wrap;gap:1.3mm}\n' +
      '.bom-tag{font-size:7.3pt;padding:.6mm 1.8mm;border-radius:1.2mm;font-weight:600}\n' +
      '.bom-tag.bus{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe}\n' +
      '.bom-tag.hw{background:#f5f3ff;color:#6d28d9;border:1px solid #ddd6fe}\n' +
      '.hi-box{border:1px solid #a7f3d0;border-left:3px solid #059669;background:#ecfdf5;border-radius:1.8mm;padding:2.5mm 3mm}\n' +
      '.hi-box small{display:block;font-family:"JetBrains Mono",Consolas,monospace;font-size:6.8pt;font-weight:700;color:#047857;text-transform:uppercase;margin-bottom:.6mm}\n' +
      '.hi-box p{font-size:8.2pt;color:#064e3b;line-height:1.38}\n' +
      '@media print{body{background:#fff}.topbar{display:none!important}.sheet{margin:0;box-shadow:none;width:100%;min-height:auto}}\n' +
      '</style>\n</head>\n<body>\n' +
      '<div class="topbar"><div class="topbar-t">Kiran Shivakumar — Executive Portfolio Packet (' +
      esc(trackLabel || 'Full Stack') +
      ')</div><div class="topbar-btns"><button type="button" class="tb-btn pri" onclick="window.print()">Print / Save Multi-Page PDF</button><button type="button" class="tb-btn" onclick="window.close()">Close</button></div></div>\n' +
      '<section class="sheet"><header class="hdr"><div><div class="hdr-ref">EXECUTIVE ENGINEERING PORTFOLIO PACKET · ' +
      esc(trackLabel || 'ALL DISCIPLINES') +
      '</div><h1>Kiran Shivakumar</h1><div class="hdr-sub">Application Engineer · LabVIEW ATE, Mixed-Vendor HALs, Computer Vision (YOLOv5 ONNX), and ROS Mobile Robotics</div></div><div class="hdr-author"><b>Bengaluru, India</b>kiran10299@gmail.com<br>+91 74830 55665<br>kiran10299.github.io</div></header>' +
      '<div class="body"><h2 class="sec-h">Verified Track Record</h2>' +
      '<div class="kpi-grid"><div class="kpi"><b>' +
      yrs +
      '</b><small>Years Experience</small></div><div class="kpi"><b>7+</b><small>Industrial ATE Systems</small></div><div class="kpi"><b>15+</b><small>Instruments Integrated</small></div><div class="kpi"><b>14</b><small>Live Browser Labs</small></div></div>' +
      '<h2 class="sec-h">Verified Technical Benchmarks &amp; Live Proofs</h2>' +
      '<div class="bench-list">' +
      '<div class="bench-item"><b>±0.003 mm PyTorch ↔ Browser ONNX Parity</b><small>Custom YOLOv5s (best.pt -> 13.8 MB FP16 ONNX) + YCrCb Richardson–Lucy + 96-Ray RANSAC running client-side at vision.html</small></div>' +
      '<div class="bench-item"><b>85% Inspection Cycle Time Reduction</b><small>Production LabVIEW TCP + PyQt5 daemon automating optical wear-scar measurement across tribology test benches at Ducom</small></div>' +
      '<div class="bench-item"><b>100% On-Time Enterprise Qualification</b><small>Mission-critical ATE &amp; DAQ commissions delivered for ISRO (SAC), NPCIL, Tata Power, GACL (19× GM10), Electrohms &amp; Oman Fiber</small></div>' +
      '<div class="bench-item"><b>38 / 38 Headless Chromium CI Checks Passing</b><small>Zero runtime JS exceptions, zero mobile/desktop overflow (360px &amp; 1440px), zero external trackers across 19 live pages</small></div>' +
      '</div>' +
      '<h2 class="sec-h">Included System Architecture Briefs in This Packet</h2>' +
      '<table class="stage-tbl"><thead><tr><th>Ref</th><th>System Architecture</th><th>Client &amp; Domain</th></tr></thead><tbody>' +
      list
        .map(function (p) {
          return '<tr><td class="st-num">' + esc(p.id) + '</td><td class="st-name">' + esc(p.title) + '</td><td>' + esc(p.client + ' · ' + (p.domain || '')) + '</td></tr>';
        })
        .join('') +
      '</tbody></table>' +
      '<div class="hi-box"><small>Interactive Portfolio &amp; Full 2-Page Resume</small><p>Explore live browser sandboxes at https://kiran10299.github.io/labs.html, run real wear-scar inference at https://kiran10299.github.io/vision.html, or download the 2-page ATS resume at https://kiran10299.github.io/KIRAN_SHIVAKUMAR_RESUME.pdf.</p></div>' +
      '</div></section>' +
      pagesHtml +
      '\n</body>\n</html>'
    );
  }

  function downloadHtml(html, filename) {
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename || 'kiran-report.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
    }, 1500);
  }

  function openOrDownload(html, filename) {
    var w = window.open('', '_blank');
    if (!w) {
      downloadHtml(html, filename);
      return false;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    return true;
  }

  root.KsReportKit = {
    esc: esc,
    buildA4Certificate: buildA4Certificate,
    buildExecutivePacket: buildExecutivePacket,
    openOrDownload: openOrDownload,
    downloadHtml: downloadHtml
  };
})(window);
