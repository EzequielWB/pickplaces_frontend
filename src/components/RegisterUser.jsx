import { useState } from 'react';

import { createUser } from '../http.js';

const MAX_NAME_LENGTH = 100;

export default function RegisterUser({ onUserCreated, onClose }) {
  const [name, setName] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('El nombre es obligatorio.');
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await createUser(name.trim());
      onUserCreated(user);
    } catch (requestError) {
      setError(requestError.message);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="panel">
      <h2>Crear usuario</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="new-user-name">Nombre</label>
        <input
          id="new-user-name"
          type="text"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          autoFocus
          onChange={(event) => setName(event.target.value)}
        />

        <div className="panel-row">
          <button type="button" className="button-text" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="button button-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Creando...' : 'Crear'}
          </button>
        </div>

        {error && <p className="status-error">{error}</p>}
      </form>
    </div>
  );
}
