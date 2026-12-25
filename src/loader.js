// Parallel JSON Data Loader for Role/, plant/, building/, monster/, place/
async function fetchJson(path) {
  const res = await fetch(path, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load ${path} (HTTP ${res.status})`);
  return res.json();
}

export async function loadGameData() {
  const [
    roles,
    weaponsData,
    cultivation,
    plants,
    buildings,
    monsters,
    village,
    wild,
    tomb,
    home,
    worldMap
  ] = await Promise.all([
    fetchJson('./Role/roles.json'),
    fetchJson('./Role/weapons.json'),
    fetchJson('./Role/cultivation.json'),
    fetchJson('./plant/plants.json'),
    fetchJson('./building/buildings.json'),
    fetchJson('./monster/monsters.json'),
    fetchJson('./place/village.json'),
    fetchJson('./place/wild.json'),
    fetchJson('./place/tomb.json'),
    fetchJson('./place/home.json'),
    fetchJson('./place/world_map.json')
  ]);

  return {
    roles,
    weapons: weaponsData.weapons,
    cultivation,
    plants,
    buildings,
    monsters,
    places: { village, wild, tomb, home },
    worldMap
  };
}
