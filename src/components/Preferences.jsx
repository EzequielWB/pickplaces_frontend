export default function Preferences({ preferences, onChange }) {
  if (!preferences) {
    return (
      <section className="panel">
        <h2>Preferencias</h2>
        <p className="fallback-text">
          Elige un usuario para configurar sus preferencias.
        </p>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>Preferencias</h2>

      <label htmlFor="sort-by">Ordenar por</label>
      <select
        id="sort-by"
        value={preferences.sortBy}
        onChange={(event) =>
          onChange({ ...preferences, sortBy: event.target.value })
        }
      >
        <option value="distance">Distancia</option>
        <option value="name">Nombre</option>
      </select>
    </section>
  );
}
