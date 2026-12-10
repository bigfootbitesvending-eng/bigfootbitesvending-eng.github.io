/* ============================================================
   Bigfoot Bites: a list grouped under headings, everything by name.
   Load it before the page's own script.

     BBGroups.byName(list, headingOf, nameOf)
       -> [{ key: 'Drinks', items: [...] }, { key: 'Other', items: [...] }]

   Headings sort by name. A blank heading becomes "Other", after
   every named one. Items sort by name inside each heading.
   Where to Buy and the Price Check List group by catalog category.

     BBGroups.locationHead(tbodyEl, locationName, columnCount)
       -> a location's header row (with space above it) for the table tools
          that list several locations: Tax, Non-Tax, Report Contacts.
     BBGroups.optionsWith(locationNames, row.location)
       -> a sorted pick list that always includes the row's own location.
   ============================================================ */
(function () {
  function byName(list, headingOf, nameOf) {
    var groups = {};
    (list || []).forEach(function (x) {
      var h = headingOf(x);
      var key = String(h == null ? '' : h).trim() || 'Other';
      (groups[key] = groups[key] || []).push(x);
    });
    return Object.keys(groups).sort(function (a, b) {
      return (a === 'Other') - (b === 'Other') || a.localeCompare(b);
    }).map(function (key) {
      return { key: key, items: groups[key].sort(function (a, b) { return String(nameOf(a)).localeCompare(String(nameOf(b))); }) };
    });
  }
  // A location's header row in a table, so the rows under it can't be read as part of the group above.
  // Space goes above every header but the first. `columns` is how many columns the table has.
  function locationHead(body, name, columns) {
    if (body.children.length) {
      var gap = document.createElement('tr');
      gap.className = 'group-gap';
      var space = document.createElement('td');
      space.colSpan = columns;
      gap.appendChild(space);
      body.appendChild(gap);
    }
    var tr = document.createElement('tr');
    tr.className = 'group-head';
    var th = document.createElement('th');
    th.colSpan = columns;
    th.scope = 'rowgroup';
    th.textContent = name;
    tr.appendChild(th);
    body.appendChild(tr);
  }

  // The choices for a location picker, plus the row's own location if the list lacks it (a location that is off),
  // so editing a row can never move it somewhere else.
  function optionsWith(list, current) {
    var all = (list || []).slice();
    if (current && all.indexOf(current) === -1) all.push(current);
    return all.sort(function (a, b) { return String(a).localeCompare(String(b)); });
  }

  window.BBGroups = { byName: byName, locationHead: locationHead, optionsWith: optionsWith };
})();
