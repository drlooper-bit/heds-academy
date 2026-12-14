/*
  Fleet owner KPI tables. These are fleet management measures as contractors with owned fleets use them.
  Formulas follow the published AEMP and CFMA Heavy Equipment Comparator definitions where they exist, or a HEDS definition already on this site.
  A benchmark appears only where a named source published one. No row carries an invented target.
  The one HEDS target (Maintenance Cost as a Percent of OEC) is read from assets/kpi-targets.js so it cannot drift.
  Fills #fleet-kpis-core and related mounts on the Fleet tab. Core table holds 8 rows, the rest are secondary.
*/
(function () {
  'use strict';
  var T = window.HEDS_KPI_TARGETS;
  var root = document.getElementById('fleet-kpis');
  var coreRoot = document.getElementById('fleet-kpis-core') || root;
  var coreRoot2 = document.getElementById('fleet-kpis-core-2');
  var secRoot = document.getElementById('fleet-kpis-secondary') || root;
  var secRoot2 = document.getElementById('fleet-kpis-secondary-2');
  if (!coreRoot && !secRoot) return;

  var S = {
    defs: ['AEMP and CFMA Comparator definitions', 'https://industryinsights247.com/aemp/Surveys/815/Metric%20Definitions.pdf'],
    c26: ['CFMA and AEMP 2026 summary', 'https://cfma.org/files/o-files/download-file/ac9e4d25-c00b-4de7-ac38-d395d986dff8'],
    c23: ['AEMP 2023 Comparator article', 'https://aemp.org/news/684147/2023-Heavy-Equipment-Comparator-Key-Performance-Insights-Across-32-KPIs.htm'],
    c23r: ['CFMA 2023 Comparator report', 'https://cfma.org/files/o-files/view-file/46323c74-0b01-4d0c-8d94-6dadcfe9c92c'],
    ce: ['Construction Equipment, April 16, 2026', 'https://www.constructionequipment.com/executive-institute/fleet-utilization/article/55371130/leveraging-tools-and-technology-to-optimize-fleet-utilization'],
    sf: ['SimplyFleet maintenance KPI guide', 'https://www.simplyfleet.app/blog/construction-fleet-maintenance-kpis'],
    fz: ['FleetZap maintenance KPI guide', 'https://fleetzap.com/guides/maintenance-kpis'],
    iso: ['ISO 15143-3 data fields (John Deere docs)', 'https://developer.deere.com/dev-docs/aemp'],
    pm: ['HEDS PM compliance article', 'blog/pm-compliance-24-hour-uptime.html'],
    oec: ['HEDS Rental KPI Library', 'rental-kpi-library.html#rental-kpis'],
    rsd: ['HEDS Rental Service Manager Dashboard', 'rental-service-manager-dashboard.html']
  };

  var oec = T && T.maintenance_cost_oec ? T.maintenance_cost_oec.text : '8% to 10% of OEC a year, with a warning above 10%';

  var CORE = [
    ['Equipment Utilization',
      'Working hours divided by planned hours, times 100.',
      'Comparator survey results for 2026: median 66%, top quarter 80% or more, bottom quarter 44% or less. These are survey results, not HEDS targets.',
      [S.defs, S.c26],
      'It shows whether the fleet works the hours you planned for it, and where idle iron or a fleet too big for the work is hiding. Plan the hours for your season.'],
    ['Equipment Availability and Downtime',
      'Scheduled hours minus downtime hours, divided by scheduled hours, times 100. Downtime is the same measure seen from the other side.',
      '',
      [S.sf, S.fz],
      'An unavailable machine stalls the crew standing around it, and that cost rarely shows up in the repair bill. Time spent waiting on a part or a dealer technician sits inside downtime.'],
    ['Cost per Operating Hour',
      'Annual owning costs plus annual operating costs, divided by annual operating hours. Owning costs are the fixed costs, such as purchase price less residual value, interest, insurance and taxes. Operating costs are fuel, wear parts, preventive maintenance and repairs.',
      '',
      [S.ce],
      'It is the number that belongs in a bid and in a keep, sell or rent decision. A machine that sits spreads its fixed cost over fewer hours, so its cost per hour climbs. Fleet operating cost is also used to compare OEMs and show which brand delivers the best uptime and the lowest cost of ownership.'],
    ['Repair and Maintenance Cost as a Percent of Estimated Replacement Value',
      'Equipment repair and maintenance costs divided by estimated replacement value, times 100. Estimated replacement value is what it would cost to replace the asset with an equivalent one.',
      'Comparator survey results for 2026: top quarter spend 8% or less of replacement value, bottom quarter spend 21% or more. These are survey results, not HEDS targets.',
      [S.defs, S.c26],
      'It is the core repair or replace screen, and it lets you compare fleets of different ages because replacement value is today\u2019s cost, not the original invoice.'],
    ['Maintenance Cost as a Percent of OEC',
      'Annual maintenance cost, with technician labor left out, divided by fleet OEC, times 100. OEC is the original equipment cost.',
      oec,
      [S.oec],
      'HEDS reads maintenance cost against what the fleet cost to buy. This is a different measure from the replacement value row above, with a different denominator and technician labor left out, so do not compare the two targets.'],
    ['Preventive Maintenance Compliance',
      'Preventive maintenance services completed by their due interval divided by preventive maintenance services due, times 100. The industry definition allows an agreed window around the due date.',
      '',
      [S.pm, S.defs],
      'A missed service shows up later as a breakdown. Set the interval in engine hours for machines that run all day without traveling far.'],
    ['Mean Time Between Failures',
      'Total uptime hours divided by the number of genuine breakdowns.',
      '',
      [S.defs, S.c26],
      'It tells you how long a machine works before it fails on shift. One failure in a paving train, a crusher line or a plant can stop the whole crew.'],
    ['Engine Idle Percent',
      'Hours reported at idle by telematics divided by total meter hours, times 100. Without telematics, use total meter hours minus working hours, divided by total meter hours.',
      '',
      [S.defs, S.iso],
      'Idle time burns fuel, adds meter hours that cut resale value, and wears the engine without moving material.']
  ];

  var SECONDARY = [
    ['Fleet Utilization, Dollars Based',
      'Actual internal job charges divided by the target job charges, times 100. Machines can be grouped by category with an average rate.',
      '',
      [S.defs],
      'Hours treat a small unit and a large one alike. Dollars give more weight to the machines that cost more to own.'],
    ['Down Events per 1,000 Hours',
      'Down events times 1,000, divided by equipment hours worked.',
      '',
      [S.defs],
      'It states reliability as a failure rate, which makes machines with different hour counts easier to compare.'],
    ['Emergency Work Hours as a Percent of Maintenance Hours',
      'Hours on emergency work orders divided by total maintenance hours, times 100.',
      '',
      [S.defs, S.c26],
      'It is the lagging partner to preventive maintenance compliance. High emergency hours usually mean the planned program is not keeping up.'],
    ['Preventive and Predictive Maintenance as a Percent of Maintenance Hours',
      'Maintenance hours spent on preventive and predictive work divided by total maintenance hours, times 100.',
      'Comparator survey results for 2023: the best in class group spent 21% of maintenance hours on preventive and predictive work, against 14.5% for the typical respondent. These are survey results, not HEDS targets.',
      [S.defs, S.c23],
      'A shop that lives on breakdowns has a low planned share. Fleets with a larger planned share also reported fewer down events.'],
    ['Repair and Maintenance Cost as a Percent of Throughput',
      'Equipment repair and maintenance costs divided by construction revenue less subcontract costs and material costs, times 100.',
      'Comparator survey results for 2026: top quarter stayed under 3% of throughput. These are survey results, not HEDS targets.',
      [S.defs, S.c26],
      'Taking out subcontracts and materials keeps the ratio steady for a contractor whose revenue includes materials it sells or work it sublets.'],
    ['Fuel as a Percent of Total Equipment Cost',
      'Fuel cost, including additives, delivery and diesel exhaust fluid, divided by total equipment cost, times 100. Total equipment cost is ownership cost plus repair and maintenance cost plus fuel.',
      'Comparator survey results for 2023 split equipment cost into 50.4% ownership, 29.9% repair and maintenance and 19.8% fuel. That is a snapshot, not a target.',
      [S.defs, S.c23r],
      'It shows whether the fleet is being eaten by capital, by the shop or by fuel, and each one points to a different fix.'],
    ['Mean Time to Repair',
      'Total hands-on mechanical repair hours divided by total completed repair jobs.',
      '',
      [S.rsd],
      'It shows how long a repair takes once a machine is in the shop. Add the time spent waiting on parts to see how long the machine is really down.']
  ];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function link(s) {
    var a = el('a', '', s[0]); a.href = s[1]; a.style.color = 'inherit'; a.style.textDecoration = 'underline';
    if (/^https?:/.test(s[1])) { a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', s[0] + ' (opens in a new tab)'); }
    return a;
  }
  function build(target, rows, heading) {
    if (!target) return;
    var h = el('h3', 'fleet-tier', heading); h.style.cssText = 'margin:18px 0 8px;font-size:1rem;';
    target.appendChild(h);
    var wrap = el('div', 'dd-wrap'), table = el('table', 'dd-table');
    var head = el('thead'), hr = el('tr');
    ['KPI', 'Formula', 'Benchmark or HEDS target, and source', 'Why it matters to a fleet owner'].forEach(function (t) { hr.appendChild(el('th', '', t)); });
    head.appendChild(hr); table.appendChild(head);
    var body = el('tbody');
    rows.forEach(function (r) {
      var tr = el('tr');
      var c0 = el('td', 'dd-kpi', r[0]); c0.setAttribute('data-label', 'KPI');
      var c1 = el('td', '', r[1]); c1.setAttribute('data-label', 'Formula');
      var c2 = el('td'); c2.setAttribute('data-label', 'Benchmark or HEDS target, and source');
      if (r[2]) c2.appendChild(el('div', '', r[2]));
      var src = el('div'); src.style.cssText = (r[2] ? 'margin-top:6px;' : '') + 'font-size:0.78rem;color:var(--muted,#94a3b8);';
      r[3].forEach(function (x, i) { if (i) src.appendChild(document.createTextNode(' and ')); src.appendChild(link(x)); });
      c2.appendChild(src);
      var c3 = el('td', '', r[4]); c3.setAttribute('data-label', 'Why it matters');
      [c0, c1, c2, c3].forEach(function (c) { tr.appendChild(c); }); body.appendChild(tr);
    });
    table.appendChild(body); wrap.appendChild(table); target.appendChild(wrap);
  }
  if (coreRoot) coreRoot.textContent = '';
  if (coreRoot2) coreRoot2.textContent = '';
  if (secRoot && secRoot !== coreRoot) secRoot.textContent = '';
  if (secRoot2) secRoot2.textContent = '';
  if (coreRoot2) {
    build(coreRoot, CORE.slice(0, 4), 'Core fleet KPIs (8)');
    build(coreRoot2, CORE.slice(4), 'Core fleet KPIs (8), continued');
  } else {
    build(coreRoot, CORE, 'Core fleet KPIs (8)');
  }
  if (secRoot2) {
    build(secRoot, SECONDARY.slice(0, 4), 'Secondary fleet measures');
    build(secRoot2, SECONDARY.slice(4), 'Secondary fleet measures, continued');
  } else {
    build(secRoot, SECONDARY, 'Secondary fleet measures');
  }
})();
