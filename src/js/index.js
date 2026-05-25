document.querySelectorAll('.faq-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.faq-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
  });
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.style.animationPlayState = 'running'; } });
}, { threshold: 0.15 });

document.querySelectorAll('.fade-up').forEach(el => {
  el.style.animationPlayState = 'paused';
  observer.observe(el);
});

const storesChip = document.getElementById('stores-chip');
const locationButton = document.getElementById('location-check-btn');
const locationResult = document.getElementById('location-result');
const stateSelect = document.getElementById('state-select');
const stateSearchBtn = document.getElementById('state-search-btn');

// carregar lista de estados do IBGE e popular o select
async function fetchBrazilStates() {
  if (!stateSelect) return;
  try {
    stateSelect.innerHTML = '<option value="">Carregando estados...</option>';
    const resp = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados');
    if (!resp.ok) throw new Error('IBGE offline');
    const arr = await resp.json();
    arr.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    stateSelect.innerHTML = '<option value="">Escolha um estado...</option>';
    arr.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.nome;
      opt.textContent = `${s.nome} (${s.sigla})`;
      stateSelect.appendChild(opt);
    });
  } catch (e) {
    console.warn('fetchBrazilStates failed', e);
    if (stateSelect) stateSelect.innerHTML = '<option value="">Não foi possível carregar estados</option>';
  }
}

// inicializar select ao carregar a página
fetchBrazilStates();

if (storesChip) {
  storesChip.addEventListener('click', () => {
    document.getElementById('lojas-perto')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

if (locationButton && locationResult) {
  locationButton.addEventListener('click', () => {
    checkNearbyStores();
  });
}

if (stateSearchBtn && stateSelect && locationResult) {
  stateSearchBtn.addEventListener('click', () => {
    const state = stateSelect.value;
    if (!state) {
      setLocationResult('warn','Selecione um estado','Escolha um estado para listar todas as lojas desse estado.');
      return;
    }
    checkStoresByState(state);
  });
}

async function checkStoresByState(stateName) {
  setLocationResult('loading', 'Consultando estado...', `Procurando pet shops e serviços no estado de ${stateName}. Isso pode levar alguns segundos.`);
  stateSearchBtn.disabled = true;

  try {
    const overpassQuery = `
      [out:json][timeout:60];
      area["name"="${stateName}"]["admin_level"="4"]["boundary"="administrative"]->.searchArea;
      (
        node["shop"~"pet|animal_feed|pet_grooming"](area.searchArea);
        way["shop"~"pet|animal_feed|pet_grooming"](area.searchArea);
        relation["shop"~"pet|animal_feed|pet_grooming"](area.searchArea);
        node["amenity"="veterinary"](area.searchArea);
        way["amenity"="veterinary"](area.searchArea);
        relation["amenity"="veterinary"](area.searchArea);
      );
      out center tags;
    `;

    const resp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: `data=${encodeURIComponent(overpassQuery)}`
    });

    if (!resp.ok) throw new Error('Erro na consulta Overpass');
    const data = await resp.json();
    const items = (data.elements || []).map(it => {
      const name = it.tags?.name || it.tags?.brand || 'Loja sem nome';
      const kind = it.tags?.shop || it.tags?.amenity || 'estabelecimento';
      const city = it.tags?.['addr:city'] || it.tags?.['addr_city'] || '';
      const addr = [it.tags?.['addr:street'], it.tags?.['addr:housenumber']].filter(Boolean).join(', ');
      const metaParts = [kind, city, addr].filter(Boolean);
      return { name, meta: metaParts.join(' · ') };
    }).slice(0, 5);

    if (!items.length) {
      setLocationResult('warn', 'Nenhuma loja encontrada', `Não encontramos lojas listadas no Overpass para o estado de ${stateName}.`);
    } else {
      // tentar enriquecer com informações do estado (GET)
      const stateInfo = await fetchStateInfo(stateName);
      const extra = stateInfo ? ` Área: ${stateInfo.display_name || stateName}.` : '';
      setLocationResult('success', `${items.length} estabelecimento(s)`, `Mostrando até 5 resultados para ${stateName}.${extra}`, items);
      // enviar um log via POST sobre a busca
      sendSearchLog({ type: 'state_search', state: stateName, results: items.length, found_at: new Date().toISOString(), osm_id: stateInfo?.osm_id });
    }
  } catch (err) {
    setLocationResult('error', 'Erro na busca', 'Não foi possível buscar lojas por estado. Tente novamente mais tarde.');
  } finally {
    stateSearchBtn.disabled = false;
  }
}

// GET: buscar informações básicas do estado no Nominatim (limite administrativo)
async function fetchStateInfo(stateName) {
  try {
    const q = encodeURIComponent(stateName + ' Brazil');
    const url = `https://nominatim.openstreetmap.org/search.php?q=${q}&format=jsonv2&limit=1`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const arr = await resp.json();
    return arr && arr.length ? arr[0] : null;
  } catch (e) {
    console.warn('fetchStateInfo failed', e);
    return null;
  }
}

// POST: enviar um log JSON simples para um endpoint remoto (demo usa httpbin)
async function sendSearchLog(payload) {
  try {
    const resp = await fetch('https://httpbin.org/post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!resp.ok) {
      console.warn('sendSearchLog: response not ok', resp.status);
      return null;
    }
    const json = await resp.json();
    console.log('sendSearchLog response', json);
    return json;
  } catch (e) {
    console.warn('sendSearchLog failed', e);
    return null;
  }
}

function setLocationResult(type, title, text, items = []) {
  const statusClass = type || 'loading';
  const listHtml = items.length
    ? `<ul class="stores-list">${items.map(item => `<li class="store-item"><strong>${item.name}</strong><span>${item.meta}</span></li>`).join('')}</ul>`
    : '';

  locationResult.innerHTML = `
    <div class="stores-status ${statusClass}">${title}</div>
    <div class="stores-summary">${text}</div>
    ${listHtml}
  `;
}

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const earthRadius = 6371;
  const toRad = value => (value * Math.PI) / 180;
  const deltaLat = toRad(lat2 - lat1);
  const deltaLon = toRad(lon2 - lon1);
  const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(deltaLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(distanceKm) {
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} m`;
  return `${distanceKm.toFixed(1)} km`;
}

async function checkNearbyStores() {
  if (!navigator.geolocation) {
    setLocationResult('error', 'Geolocalização indisponível', 'Seu navegador não suporta a captura de localização.');
    return;
  }

  setLocationResult('loading', 'Localizando...', 'Pedindo permissão para consultar lojas próximas.');
  locationButton.disabled = true;

  navigator.geolocation.getCurrentPosition(async position => {
    const { latitude, longitude } = position.coords;

    try {
      const radiusMeters = 50000;
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node(around:${radiusMeters},${latitude},${longitude})["shop"~"pet|animal_feed|pet_grooming"];
          way(around:${radiusMeters},${latitude},${longitude})["shop"~"pet|animal_feed|pet_grooming"];
          relation(around:${radiusMeters},${latitude},${longitude})["shop"~"pet|animal_feed|pet_grooming"];
          node(around:${radiusMeters},${latitude},${longitude})["amenity"="veterinary"];
          way(around:${radiusMeters},${latitude},${longitude})["amenity"="veterinary"];
          relation(around:${radiusMeters},${latitude},${longitude})["amenity"="veterinary"];
        );
        out center tags;
      `;

      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: `data=${encodeURIComponent(overpassQuery)}`
      });

      if (!response.ok) {
        throw new Error('Falha ao consultar a API de lojas.');
      }

      const data = await response.json();
      const stores = (data.elements || [])
        .map(item => {
          const lat = item.lat ?? item.center?.lat;
          const lon = item.lon ?? item.center?.lon;
          if (typeof lat !== 'number' || typeof lon !== 'number') return null;

          const distanceKm = haversineDistanceKm(latitude, longitude, lat, lon);
          const name = item.tags?.name || item.tags?.brand || 'Loja sem nome';
          const kind = item.tags?.shop || item.tags?.amenity || 'estabelecimento';

          return {
            name,
            distanceKm,
            meta: `${kind} · ${formatDistance(distanceKm)}`
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 5);

      if (!stores.length) {
        setLocationResult('warn', 'Nenhuma loja encontrada', 'Não encontramos pet shops ou serviços veterinários num raio de 50 km da sua localização.');
      } else {
        setLocationResult('success', `${stores.length} loja(s) encontrada(s)`, 'Encontramos opções próximas da sua área. As mais perto aparecem abaixo.', stores);
      }
    } catch (error) {
      setLocationResult('error', 'Não foi possível consultar', 'Tivemos um erro ao validar as lojas próximas. Tente novamente em instantes.');
    } finally {
      locationButton.disabled = false;
    }
  }, () => {
    setLocationResult('error', 'Permissão negada', 'Ative a localização no navegador para consultar lojas próximas.');
    locationButton.disabled = false;
  }, {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 60000
  });
}
