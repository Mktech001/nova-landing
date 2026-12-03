/* ==========================================================================
   MK Tech — product admin
   Drafts live in localStorage. Publishing writes data/products.json to GitHub
   with a fine-grained token supplied by the administrator (session only).
   ========================================================================== */

(function () {
  'use strict';

  var MK = window.MK;
  var STORAGE_KEY = 'mktech-products-draft';
  var TOKEN_KEY = 'mktech-github-token';
  var API = 'https://api.github.com';

  /* ---------- Elements ---------- */
  var listEl = document.getElementById('adminList');
  var countEl = document.getElementById('adminCount');
  var draftStateEl = document.getElementById('draftState');
  var form = document.getElementById('productForm');
  var formTitle = document.getElementById('formTitle');
  var statusEl = document.getElementById('adminStatus');
  var publishStatus = document.getElementById('publishStatus');
  var deleteBtn = document.getElementById('deleteProduct');
  var newBtn = document.getElementById('newProduct');
  var loadPublishedBtn = document.getElementById('loadPublished');
  var exportBtn = document.getElementById('exportJson');
  var importBtn = document.getElementById('importBtn');
  var importInput = document.getElementById('importFile');
  var publishBtn = document.getElementById('publishBtn');
  var forgetTokenBtn = document.getElementById('forgetToken');
  var uploadImagesBtn = document.getElementById('uploadImagesBtn');
  var imageUpload = document.getElementById('pfImageUpload');
  var imageStatus = document.getElementById('imageStatus');

  if (!form) return;

  /* ---------- Fields ---------- */
  var fields = {
    name: document.getElementById('pfName'),
    category: document.getElementById('pfCategory'),
    condition: document.getElementById('pfCondition'),
    brand: document.getElementById('pfBrand'),
    model: document.getElementById('pfModel'),
    price: document.getElementById('pfPrice'),
    variants: document.getElementById('pfVariants'),
    availability: document.getElementById('pfAvailability'),
    description: document.getElementById('pfDescription'),
    specs: document.getElementById('pfSpecs'),
    images: document.getElementById('pfImages'),
    warranty: document.getElementById('pfWarranty'),
    featured: document.getElementById('pfFeatured')
  };

  var state = {
    products: [],
    selectedId: null,
    isNew: true,
    dirty: false,
    source: 'empty'
  };

  /* ---------- Helpers ---------- */
  function setStatus(el, message, type) {
    if (!el) return;
    el.textContent = message || '';
    el.className = 'admin-status' + (type ? ' ' + type : '');
  }

  function setDraftState(message) {
    if (draftStateEl) draftStateEl.textContent = message;
  }

  function readDraft() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw == null) return null;
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return parsed.map(MK.normalizeProduct).filter(function (product) {
        return product.id && product.name;
      });
    } catch (e) {
      return null;
    }
  }

  function writeDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.products));
      return true;
    } catch (e) {
      setStatus(statusEl, 'This browser could not save the draft (storage full or disabled). Use Export JSON to keep your work.', 'err');
      return false;
    }
  }

  function markDirty() {
    state.dirty = true;
  }

  function confirmDiscard() {
    if (!state.dirty) return true;
    return window.confirm('You have unsaved changes in this form. Discard them?');
  }

  function categoryOptions() {
    if (!fields.category) return;
    fields.category.innerHTML = MK.CATEGORIES.map(function (category) {
      return '<option value="' + MK.escapeHtml(category.id) + '">' +
        MK.escapeHtml(category.label) + '</option>';
    }).join('');
  }

  /* ---------- Form ---------- */
  function clearForm() {
    fields.name.value = '';
    fields.category.value = MK.CATEGORIES[0].id;
    fields.condition.value = 'new';
    fields.brand.value = '';
    fields.model.value = '';
    fields.price.value = '';
    fields.variants.value = '';
    fields.availability.value = 'in_stock';
    fields.description.value = '';
    fields.specs.value = '';
    fields.images.value = '';
    fields.warranty.value = '';
    fields.featured.checked = false;

    Object.keys(fields).forEach(function (key) {
      if (fields[key] && fields[key].setAttribute) {
        fields[key].removeAttribute('aria-invalid');
      }
    });
  }

  function fillForm(product) {
    fields.name.value = product.name || '';
    fields.category.value = product.category || MK.CATEGORIES[0].id;
    fields.condition.value = product.condition === 'fairly_used' ? 'fairly_used' : 'new';
    fields.brand.value = product.brand || '';
    fields.model.value = product.model || '';
    fields.price.value = String(product.price || 0);
    fields.variants.value = MK.variantsToText(product.variants);
    fields.availability.value = product.availability === 'out_of_stock' ? 'out_of_stock' : 'in_stock';
    fields.description.value = product.description || '';
    fields.specs.value = MK.specsToText(product.specs);
    fields.images.value = (product.images || []).join('\n');
    fields.warranty.value = product.warranty || '';
    fields.featured.checked = Boolean(product.featured);
  }

  function resetEditor() {
    state.isNew = true;
    state.selectedId = null;
    state.dirty = false;

    clearForm();
    if (formTitle) formTitle.textContent = 'New product';
    if (deleteBtn) deleteBtn.hidden = true;
    setStatus(statusEl, '');
    renderList();
  }

  function showNewForm() {
    resetEditor();
    if (fields.name) fields.name.focus();
  }

  function showProduct(id) {
    var product = state.products.find(function (item) { return item.id === id; });
    if (!product) return;

    state.isNew = false;
    state.selectedId = product.id;
    state.dirty = false;

    fillForm(product);
    if (formTitle) formTitle.textContent = 'Edit product';
    if (deleteBtn) deleteBtn.hidden = false;
    setStatus(statusEl, '');
    renderList();
  }

  function collectDraft() {
    var name = fields.name.value.trim();
    var priceText = fields.price.value.trim();
    var price = Number(priceText);
    var variants = MK.parseVariantsText(fields.variants.value);
    var variantPrices = variants
      .map(function (variant) { return variant.price; })
      .filter(function (value) { return value > 0; });

    var invalid = [];

    Object.keys(fields).forEach(function (key) {
      if (fields[key] && fields[key].removeAttribute) {
        fields[key].removeAttribute('aria-invalid');
      }
    });

    if (!name) {
      invalid.push({ el: fields.name, message: 'Enter the product name.' });
    }

    if (!fields.category.value) {
      invalid.push({ el: fields.category, message: 'Choose a category.' });
    }

    if (fields.condition.value !== 'new' && fields.condition.value !== 'fairly_used') {
      invalid.push({ el: fields.condition, message: 'Choose the condition.' });
    }

    if (variants.length && variants.some(function (variant) { return !variant.price; })) {
      invalid.push({ el: fields.variants, message: 'Enter a Naira price for every storage size, or remove the size.' });
    }

    if (!variantPrices.length && (!priceText || !isFinite(price) || price < 0)) {
      invalid.push({ el: fields.price, message: 'Enter a price in Naira, or 0 for “Price on request”.' });
    }

    if (variantPrices.length) price = Math.min.apply(null, variantPrices);

    var images = fields.images.value
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(Boolean)
      .filter(function (line) {
        return !/^(javascript|data|vbscript):/i.test(line);
      });

    if (invalid.length) {
      invalid.forEach(function (item) {
        if (item.el && item.el.setAttribute) item.el.setAttribute('aria-invalid', 'true');
      });
      setStatus(statusEl, invalid[0].message, 'err');
      if (invalid[0].el) invalid[0].el.focus();
      return null;
    }

    var raw = {
      name: name,
      category: fields.category.value,
      condition: fields.condition.value,
      brand: fields.brand.value.trim(),
      model: fields.model.value.trim(),
      price: Math.round(price),
      variants: variants,
      availability: fields.availability.value,
      description: fields.description.value.trim(),
      specs: MK.parseSpecsText(fields.specs.value),
      images: images,
      warranty: fields.warranty.value.trim(),
      featured: fields.featured.checked
    };

    return MK.normalizeProduct(raw);
  }

  function saveProduct(event) {
    event.preventDefault();
    var draft = collectDraft();
    if (!draft) return;

    if (state.isNew) {
      var taken = state.products.map(function (item) { return item.id; });
      var base = [draft.brand, draft.model, draft.name].filter(Boolean).join(' ');
      draft.id = MK.uniqueId(base || draft.name, taken);
      draft.createdAt = new Date().toISOString();
      state.products.unshift(draft);
    } else {
      var index = state.products.findIndex(function (item) {
        return item.id === state.selectedId;
      });
      if (index === -1) {
        setStatus(statusEl, 'That product is no longer in the list. Create it again.', 'err');
        return;
      }
      draft.id = state.products[index].id;
      draft.createdAt = state.products[index].createdAt || new Date().toISOString();
      state.products[index] = draft;
    }

    state.selectedId = draft.id;
    state.isNew = false;
    state.dirty = false;

    if (writeDraft()) {
      setDraftState('Local drafts · ' + countLabel(state.products.length) + ' (not published)');
      setStatus(statusEl, 'Draft saved for “' + draft.name + '”. Publish to GitHub to make it live.', 'ok');
    }

    if (formTitle) formTitle.textContent = 'Edit product';
    if (deleteBtn) deleteBtn.hidden = false;
    renderList();
  }

  function deleteProduct() {
    if (state.isNew || !state.selectedId) return;

    var product = state.products.find(function (item) { return item.id === state.selectedId; });
    if (!product) return;

    if (!window.confirm('Delete “' + product.name + '” from the local draft? The live site changes only after you publish.')) {
      return;
    }

    state.products = state.products.filter(function (item) { return item.id !== state.selectedId; });
    writeDraft();
    setDraftState('Local drafts · ' + countLabel(state.products.length) + ' (not published)');

    showNewForm();
    setStatus(statusEl, '“' + product.name + '” was removed from the local draft.', 'ok');
  }

  /* ---------- List ---------- */
  function countLabel(count) {
    return count + (count === 1 ? ' product' : ' products');
  }

  function renderList() {
    if (!listEl) return;

    if (countEl) countEl.textContent = String(state.products.length);
    listEl.innerHTML = '';

    if (!state.products.length) {
      var empty = document.createElement('p');
      empty.className = 'help-box';
      empty.textContent = 'No products in this draft yet. Use “New product” to add the first listing.';
      listEl.appendChild(empty);
      return;
    }

    state.products.forEach(function (product) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'admin-list-item';
      button.setAttribute('data-id', product.id);
      if (product.id === state.selectedId) button.setAttribute('aria-current', 'true');

      var title = document.createElement('strong');
      title.textContent = product.name;

      var meta = document.createElement('span');
      meta.textContent = [
        MK.categoryLabel(product.category),
        MK.priceLabel(product),
        MK.availabilityLabel(product.availability)
      ].join(' · ');

      button.appendChild(title);
      button.appendChild(meta);
      button.addEventListener('click', function () {
        if (product.id === state.selectedId) return;
        if (!confirmDiscard()) return;
        showProduct(product.id);
      });

      listEl.appendChild(button);
    });
  }

  /* ---------- Load / reload ---------- */
  function useProducts(products, source) {
    state.products = products;
    state.source = source;
    resetEditor();

    if (source === 'draft') {
      setDraftState('Local drafts · ' + countLabel(products.length) + ' (not published)');
    } else if (source === 'published') {
      setDraftState('Published catalogue · ' + countLabel(products.length));
    } else {
      setDraftState('New empty draft · not published');
    }
  }

  function loadPublished(silent) {
    setStatus(statusEl, 'Loading the published catalogue…');
    return MK.loadJson('data/products.json')
      .then(function (raw) {
        var products = (Array.isArray(raw) ? raw : [])
          .map(MK.normalizeProduct)
          .filter(function (product) { return product.id && product.name; });

        try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
        useProducts(products, 'published');
        if (silent) {
          setStatus(statusEl, 'Published catalogue loaded.', 'ok');
        } else {
          setStatus(statusEl, 'Published catalogue loaded. Any local draft was discarded.', 'ok');
        }
        return products;
      })
      .catch(function () {
        if (silent) return null;
        setStatus(statusEl, 'The published catalogue could not be loaded. You can still build a draft and publish it.', 'err');
        return null;
      });
  }

  function boot() {
    categoryOptions();
    clearForm();

    var draft = readDraft();
    if (draft) {
      useProducts(draft, 'draft');
      setStatus(statusEl, 'Local draft loaded. These changes are not live until you publish.', '');
      if (draft.length) showProduct(draft[0].id);
      return;
    }

    loadPublished(true).then(function (products) {
      if (!products) {
        useProducts([], 'empty');
        setStatus(
          statusEl,
          'The published catalogue could not be loaded. You can still build a draft and publish it.',
          'err'
        );
      }
    });
  }

  /* ---------- Export / import ---------- */
  function exportJson() {
    var blob = new Blob([JSON.stringify(state.products, null, 2) + '\n'], {
      type: 'application/json'
    });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    var date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = 'products-' + date + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus(statusEl, 'Catalogue exported as JSON.', 'ok');
  }

  function importJson(file) {
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setStatus(statusEl, 'That file is larger than 2 MB. Import a smaller catalogue file.', 'err');
      return;
    }

    file.text().then(function (text) {
      var parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        setStatus(statusEl, 'That file is not valid JSON.', 'err');
        return;
      }

      if (!Array.isArray(parsed)) {
        setStatus(statusEl, 'The JSON file must contain a list of products.', 'err');
        return;
      }

      var products = parsed.map(MK.normalizeProduct).filter(function (product) {
        return product.id && product.name;
      });

      if (parsed.length && !products.length) {
        setStatus(statusEl, 'No products in that file had both an id and a name.', 'err');
        return;
      }

      if (!window.confirm('Replace the current draft with ' + countLabel(products.length) + ' from this file?')) {
        return;
      }

      useProducts(products, 'draft');
      writeDraft();
      setDraftState('Local drafts · ' + countLabel(products.length) + ' (not published)');
      setStatus(statusEl, 'Imported ' + countLabel(products.length) + '. Publish to GitHub when ready.', 'ok');
    }).catch(function () {
      setStatus(statusEl, 'That file could not be read.', 'err');
    });
  }

  /* ---------- Publish ---------- */
  function utf8ToBase64(text) {
    var bytes = new TextEncoder().encode(text);
    var binary = '';
    for (var i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function publish() {
    var owner = document.getElementById('ghOwner').value.trim();
    var repo = document.getElementById('ghRepo').value.trim();
    var branch = document.getElementById('ghBranch').value.trim() || 'main';
    var path = document.getElementById('ghPath').value.trim().replace(/^\/+/, '');
    var token = document.getElementById('ghToken').value.trim();

    if (!owner || !repo || !path) {
      setStatus(publishStatus, 'Fill in the owner, repository and file path.', 'err');
      return;
    }
    if (!token) {
      setStatus(publishStatus, 'Enter a GitHub token with Contents: Read and write permission.', 'err');
      return;
    }
    if (!state.products.length) {
      var proceed = window.confirm(
        'The draft is empty. Publishing it will remove every product from the live shop. Continue?'
      );
      if (!proceed) return;
    }

    var confirmed = window.confirm(
      'Publish ' + countLabel(state.products.length) + ' to ' +
      owner + '/' + repo + ' (' + branch + ', ' + path + ')? This updates the public website.'
    );
    if (!confirmed) return;

    var content = JSON.stringify(state.products, null, 2) + '\n';
    var url = API + '/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) +
      '/contents/' + path.split('/').map(encodeURIComponent).join('/');

    publishBtn.disabled = true;
    setStatus(publishStatus, 'Checking the current file on GitHub…');

    var headers = {
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer ' + token,
      'X-GitHub-Api-Version': '2022-11-28'
    };

    fetch(url + '?ref=' + encodeURIComponent(branch), { headers: headers })
      .then(function (response) {
        if (response.status === 404) return null;
        if (response.status === 401) throw new Error('GitHub rejected the token (401). Check that it is valid and not expired.');
        if (response.status === 403) throw new Error('GitHub denied access (403). The token needs Contents: Read and write for this repository.');
        if (!response.ok) throw new Error('GitHub returned ' + response.status + ' while reading the current file.');
        return response.json();
      })
      .then(function (current) {
        var body = {
          message: 'Update product catalogue (MK Tech admin)',
          content: utf8ToBase64(content),
          branch: branch
        };
        if (current && current.sha) body.sha = current.sha;

        return fetch(url, {
          method: 'PUT',
          headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
          body: JSON.stringify(body)
        });
      })
      .then(function (response) {
        if (response.status === 401) throw new Error('GitHub rejected the token (401).');
        if (response.status === 403) throw new Error('GitHub denied the write (403). Ensure the token can write Contents for this repository.');
        if (response.status === 404) throw new Error('Repository or path not found (404). Check owner, repository, branch and file path.');
        if (response.status === 409) throw new Error('The file changed on GitHub (409). Click “Reload published catalogue”, then add your changes again.');
        if (response.status === 422) throw new Error('GitHub rejected the commit (422). Check the branch name and token permissions.');
        if (!response.ok) throw new Error('GitHub returned ' + response.status + ' while publishing.');
        return response.json();
      })
      .then(function (result) {
        try { sessionStorage.setItem(TOKEN_KEY, token); } catch (e) { /* ignore */ }
        setDraftState('Published just now · ' + countLabel(state.products.length));
        setStatus(
          publishStatus,
          'Published successfully' + (result && result.commit && result.commit.sha
            ? ' (commit ' + result.commit.sha.slice(0, 7) + ')'
            : '') + '. GitHub Pages usually updates within a minute.',
          'ok'
        );
      })
      .catch(function (error) {
        setStatus(publishStatus, error.message || 'Publishing failed.', 'err');
      })
      .then(function () {
        publishBtn.disabled = false;
      });
  }

  /* ---------- GitHub photo upload ---------- */
  function getGitHubSettings() {
    var owner = document.getElementById('ghOwner').value.trim();
    var repo = document.getElementById('ghRepo').value.trim();
    var branch = document.getElementById('ghBranch').value.trim() || 'main';
    var token = document.getElementById('ghToken').value.trim();
    var panel = document.getElementById('publishPanel');

    if (!owner || !repo) {
      if (panel) panel.open = true;
      setStatus(imageStatus, 'Fill in the owner and repository under “Publish to GitHub” first.', 'err');
      return null;
    }
    if (!token) {
      if (panel) panel.open = true;
      setStatus(imageStatus, 'Enter a GitHub token under “Publish to GitHub” first.', 'err');
      var tokenField = document.getElementById('ghToken');
      if (tokenField) tokenField.focus();
      return null;
    }

    return { owner: owner, repo: repo, branch: branch, token: token };
  }

  function imageExtension(file) {
    if (file.type === 'image/png') return 'png';
    if (file.type === 'image/webp') return 'webp';
    return 'jpg';
  }

  function readFileBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var result = String(reader.result || '');
        var comma = result.indexOf(',');
        if (comma === -1) {
          reject(new Error('The image could not be read.'));
          return;
        }
        resolve(result.slice(comma + 1));
      };
      reader.onerror = function () {
        reject(new Error('The image could not be read.'));
      };
      reader.readAsDataURL(file);
    });
  }

  function uploadImageFile(file, settings, productSlug) {
    var fileBase = MK.slugify(String(file.name || '').replace(/\.[^.]+$/, '')) || 'photo';
    var stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var path = 'assets/products/' +
      (productSlug ? productSlug.slice(0, 40) + '-' : '') +
      fileBase.slice(0, 30) + '-' + stamp + '.' + imageExtension(file);

    var url = API + '/repos/' + encodeURIComponent(settings.owner) + '/' +
      encodeURIComponent(settings.repo) + '/contents/' +
      path.split('/').map(encodeURIComponent).join('/');

    return readFileBase64(file).then(function (base64) {
      return fetch(url, {
        method: 'PUT',
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: 'Bearer ' + settings.token,
          'X-GitHub-Api-Version': '2022-11-28',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: 'Upload product photo (' + file.name + ') via MK Tech admin',
          content: base64,
          branch: settings.branch
        })
      });
    }).then(function (response) {
      if (response.status === 401) throw new Error('GitHub rejected the token (401).');
      if (response.status === 403) throw new Error('GitHub denied the upload (403). The token needs Contents: Read and write.');
      if (response.status === 404) throw new Error('Repository or branch not found (404). Check the publish settings.');
      if (response.status === 409) throw new Error('A file with that name already exists (409). Try again.');
      if (response.status === 422) throw new Error('GitHub rejected the upload (422). Check the branch name and token permissions.');
      if (!response.ok) throw new Error('GitHub returned ' + response.status + ' while uploading.');
      return path;
    });
  }

  function appendImagePaths(paths) {
    if (!paths.length || !fields.images) return;
    var current = fields.images.value
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(Boolean);

    paths.forEach(function (path) {
      if (current.indexOf(path) === -1) current.push(path);
    });

    fields.images.value = current.join('\n');
    markDirty();
  }

  function uploadImages(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    if (files.length > 8) {
      setStatus(imageStatus, 'Upload at most 8 photos at a time.', 'err');
      return;
    }

    var allowed = ['image/jpeg', 'image/png', 'image/webp'];
    for (var i = 0; i < files.length; i += 1) {
      if (allowed.indexOf(files[i].type) === -1) {
        setStatus(imageStatus, '“' + files[i].name + '” is not a JPEG, PNG or WebP image.', 'err');
        return;
      }
      if (files[i].size > 8 * 1024 * 1024) {
        setStatus(imageStatus, '“' + files[i].name + '” is larger than 8 MB.', 'err');
        return;
      }
    }

    var settings = getGitHubSettings();
    if (!settings) return;

    var confirmed = window.confirm(
      'Upload ' + files.length + (files.length === 1 ? ' photo' : ' photos') + ' to ' +
      settings.owner + '/' + settings.repo + ' (' + settings.branch + ')? They will be public.'
    );
    if (!confirmed) return;

    var productSlug = MK.slugify([
      fields.brand.value,
      fields.model.value,
      fields.name.value
    ].filter(Boolean).join(' '));

    var uploaded = [];
    var index = 0;

    uploadImagesBtn.disabled = true;
    imageUpload.disabled = true;

    function finish(error) {
      appendImagePaths(uploaded);
      if (uploaded.length) {
        try { sessionStorage.setItem(TOKEN_KEY, settings.token); } catch (e) { /* ignore */ }
      }

      if (error) {
        setStatus(
          imageStatus,
          (uploaded.length ? 'Uploaded ' + uploaded.length + ' photo(s) and added their paths. ' : '') +
          error.message,
          'err'
        );
      } else {
        setStatus(
          imageStatus,
          'Uploaded ' + uploaded.length + ' photo(s). Save the draft, then publish the catalogue.',
          'ok'
        );
      }

      uploadImagesBtn.disabled = false;
      imageUpload.disabled = false;
      imageUpload.value = '';
    }

    function next() {
      if (index >= files.length) {
        finish(null);
        return;
      }

      var file = files[index];
      setStatus(imageStatus, 'Uploading ' + (index + 1) + ' of ' + files.length + '…');

      uploadImageFile(file, settings, productSlug)
        .then(function (path) {
          uploaded.push(path);
          index += 1;
          next();
        })
        .catch(function (error) {
          finish(new Error('Stopped at “' + file.name + '”: ' + (error.message || 'upload failed.')));
        });
    }

    next();
  }

  /* ---------- Token memory (session only) ---------- */
  function restoreToken() {
    var tokenField = document.getElementById('ghToken');
    if (!tokenField) return;
    try {
      var token = sessionStorage.getItem(TOKEN_KEY);
      if (token) tokenField.value = token;
    } catch (e) { /* ignore */ }
  }

  function forgetToken() {
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ }
    var tokenField = document.getElementById('ghToken');
    if (tokenField) tokenField.value = '';
    setStatus(publishStatus, 'Token removed from this browser session.', 'ok');
  }

  /* ---------- Wiring ---------- */
  form.addEventListener('input', markDirty);
  form.addEventListener('change', markDirty);
  form.addEventListener('submit', saveProduct);

  if (newBtn) {
    newBtn.addEventListener('click', function () {
      if (!confirmDiscard()) return;
      showNewForm();
    });
  }

  if (deleteBtn) deleteBtn.addEventListener('click', deleteProduct);
  if (exportBtn) exportBtn.addEventListener('click', exportJson);
  if (publishBtn) publishBtn.addEventListener('click', publish);
  if (forgetTokenBtn) forgetTokenBtn.addEventListener('click', forgetToken);

  if (uploadImagesBtn && imageUpload) {
    uploadImagesBtn.addEventListener('click', function () {
      imageUpload.click();
    });
    imageUpload.addEventListener('change', function () {
      uploadImages(imageUpload.files);
    });
  }

  if (importInput) {
    if (importBtn) {
      importBtn.addEventListener('click', function () {
        importInput.click();
      });
    }
    importInput.addEventListener('change', function () {
      var file = importInput.files && importInput.files[0];
      importJson(file);
      importInput.value = '';
    });
  }

  if (loadPublishedBtn) {
    loadPublishedBtn.addEventListener('click', function () {
      if (!window.confirm('Discard the current local draft and reload the published catalogue?')) return;
      loadPublished(false);
    });
  }

  restoreToken();
  boot();
})();
