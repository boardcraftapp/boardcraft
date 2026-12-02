// Inspiration board: one per party. Paste a link (Pinterest, Instagram, a blog) and we show its picture,
// or add your own photo. Each idea can have a short note. Saved in this browser, like the rest of the party.
// Photos are kept under their own storage key so a full browser can't break the rest of the saved work.
var FREE_INSPO_LIMIT = 12;
var INSPO_IMG_PREFIX = "boardcraft:inspo:";
var INSPO_MAX_IMG = 1000;

function inspoList() {
  var l = Store.get("inspo", []);
  return Array.isArray(l) ? l : [];
}
function saveInspo(list) {
  Store.set("inspo", list);
}
function inspoCanAdd() {
  if (Account.hasExtras() || inspoList().length < FREE_INSPO_LIMIT) return true;
  showExtras("More than " + FREE_INSPO_LIMIT + " ideas on an inspiration board");
  return false;
}
function inspoPhoto(id) {
  try {
    var s = localStorage.getItem(INSPO_IMG_PREFIX + id);
    return typeof s === "string" && /^data:image\/(jpeg|webp|png);base64,/.test(s) ? s : null;
  } catch (e) {
    return null;
  }
}
function safeHttp(u) {
  return /^https?:\/\//i.test(String(u || "")) ? String(u) : "";
}

function renderInspo() {
  var el = document.getElementById("inspoBody");
  if (!el) return;
  var list = inspoList();
  var extras = Account.hasExtras();
  // Keep anything half-typed in the link box when a preview arrives and the board redraws.
  var old = document.getElementById("inspoUrl");
  var typed = old ? old.value : "";
  var hadFocus = old && document.activeElement === old;
  var html =
    '<div class="card inspo-add"><h3>Inspiration board</h3>' +
    '<p class="muted small" style="margin:-0.4rem 0 0.8rem">Save ideas for this party: Pinterest pins, Instagram posts, recipes from a blog, or your own photos.</p>' +
    '<form class="todo-add" onsubmit="event.preventDefault();addInspoLink()"><input type="text" id="inspoUrl" inputmode="url" autocomplete="off" maxlength="2000" placeholder="Paste a Pinterest or website link">' +
    '<button class="btn primary" id="inspoAddBtn" type="submit" style="padding:0.5rem 1.1rem">Add link</button></form>' +
    '<div class="row-gap"><label class="btn" for="inspoFile">' + icon("inspo", 16) + ' Add a photo</label><input type="file" id="inspoFile" accept="image/*" hidden onchange="addInspoPhoto(this)">' +
    '<span class="muted small">' + (extras ? list.length + (list.length === 1 ? " idea" : " ideas") : list.length + " of " + FREE_INSPO_LIMIT + " free") + "</span></div></div>";

  if (!list.length) {
    html +=
      '<div class="card inspo-empty"><p><b>How to save from Pinterest:</b> open a pin, tap <b>Share</b>, then <b>Copy link</b>, and paste it above. Instagram and most websites work the same way.</p></div>';
  } else {
    html += '<div class="inspo-grid">';
    list
      .slice()
      .reverse()
      .forEach(function (it) {
        var img = it.kind === "photo" ? inspoPhoto(it.imgId) : safeHttp(it.image);
        var link = safeHttp(it.url);
        html +=
          '<div class="inspo-card" id="ic-' + esc(it.id) + '">' +
          (it.loading && Date.now() - (it.added || 0) < 30000
            ? '<div class="inspo-ph"><span class="spin"></span>Getting the picture…</div>'
            : img
              ? (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">' : "") +
                '<img src="' + esc(img) + '" alt="' + esc(it.title || "Inspiration") + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest(\'.inspo-card\').classList.add(\'noimg\')">' +
                (link ? "</a>" : "") +
                '<a class="inspo-ph inspo-fallback"' + (link ? ' href="' + esc(link) + '" target="_blank" rel="noopener"' : "") + ">" + icon("inspo", 28) + "<span>" + esc(it.site || "Photo") + "</span></a>"
              : '<a class="inspo-ph" href="' + esc(link) + '" target="_blank" rel="noopener">' + icon("inspo", 28) + "<span>" + esc(it.site || "Open link") + "</span></a>") +
          '<div class="inspo-meta">' +
          (it.title ? '<div class="inspo-title">' + esc(it.title) + "</div>" : "") +
          (link ? '<div class="inspo-site">' + esc(it.site || "") + "</div>" : "") +
          '<textarea class="inspo-note" rows="1" maxlength="300" placeholder="Add a note…" onchange="setInspoNote(\'' + esc(it.id) + '\',this.value)">' + esc(it.note || "") + "</textarea>" +
          '<button class="todo-del" aria-label="Remove idea" title="Remove" onclick="removeInspo(\'' + esc(it.id) + '\')">' + icon("trash", 16) + "</button>" +
          "</div></div>";
      });
    html += "</div>";
  }
  el.innerHTML = html;
  var box = document.getElementById("inspoUrl");
  box.value = typed;
  if (hadFocus) box.focus();
}

function addInspoLink() {
  var input = document.getElementById("inspoUrl");
  var raw = input.value.trim();
  // Pinterest's share text can include words before the link; pull out the link itself.
  var m = raw.match(/https?:\/\/[^\s<>"']+/i);
  if (!m && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(raw)) m = ["https://" + raw];
  if (!m) {
    toast("Paste a full link, like https://pin.it/...");
    input.focus();
    return;
  }
  if (!inspoCanAdd()) return;
  var url = m[0];
  var host = "";
  try { host = new URL(url).hostname.replace(/^www\./, ""); } catch (e) {}
  var item = { id: Store.newId(), kind: "link", url: url, site: host, title: "", image: "", note: "", loading: true, added: Date.now() };
  var partyId = Store.get("activeParty");
  var list = inspoList();
  list.push(item);
  saveInspo(list);
  input.value = "";
  renderInspo();

  fetch(SUPABASE_URL + "/functions/v1/link-preview", {
    method: "POST",
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SUPABASE_ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ url: url }),
  })
    .then(function (r) { return r.json(); })
    .catch(function () { return {}; })
    .then(function (d) {
      d = d || {};
      // The party might have been switched while we waited, so update the party the idea was added to.
      var l = Store.getFor(partyId, "inspo", []);
      var it = (Array.isArray(l) ? l : []).filter(function (x) { return x.id === item.id; })[0];
      if (!it) return;
      it.loading = false;
      if (safeHttp(d.url)) it.url = d.url;
      it.image = safeHttp(d.image);
      it.title = String(d.title || "").slice(0, 140);
      it.site = String(d.site || it.site || "").slice(0, 60);
      Store.setFor(partyId, "inspo", l);
      if (Store.get("activeParty") === partyId) renderInspo();
    });
}

function addInspoPhoto(input) {
  var file = input.files && input.files[0];
  input.value = "";
  if (!file) return;
  if (!/^image\//.test(file.type)) {
    toast("Please choose a photo.");
    return;
  }
  if (!inspoCanAdd()) return;
  var img = new Image();
  var src = URL.createObjectURL(file);
  img.onload = function () {
    var s = Math.min(1, INSPO_MAX_IMG / Math.max(img.width, img.height));
    var c = document.createElement("canvas");
    c.width = Math.round(img.width * s);
    c.height = Math.round(img.height * s);
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(src);
    var data = c.toDataURL("image/jpeg", 0.8);
    var id = "in" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    try {
      localStorage.setItem(INSPO_IMG_PREFIX + id, data);
    } catch (e) {
      toast("This device is out of room for more photos. Remove a few, or save links instead.");
      return;
    }
    var list = inspoList();
    list.push({ id: Store.newId(), kind: "photo", imgId: id, title: "", note: "", added: Date.now() });
    saveInspo(list);
    renderInspo();
  };
  img.onerror = function () {
    URL.revokeObjectURL(src);
    toast("Sorry, that photo couldn't be opened. Try a JPG or PNG.");
  };
  img.src = src;
}

function setInspoNote(id, note) {
  var list = inspoList();
  list.forEach(function (it) {
    if (it.id === id) it.note = String(note || "").slice(0, 300);
  });
  saveInspo(list);
}

function removeInspo(id) {
  var list = inspoList();
  var gone = list.filter(function (it) { return it.id === id; })[0];
  saveInspo(list.filter(function (it) { return it.id !== id; }));
  // A copied party shares photos with the original, so only delete a photo nobody else uses.
  if (gone && gone.imgId) {
    var used = Parties.list().some(function (p) {
      var l = Store.getFor(p.id, "inspo", []);
      return Array.isArray(l) && l.some(function (x) { return x.imgId === gone.imgId; });
    });
    if (!used) {
      try { localStorage.removeItem(INSPO_IMG_PREFIX + gone.imgId); } catch (e) {}
    }
  }
  renderInspo();
}
