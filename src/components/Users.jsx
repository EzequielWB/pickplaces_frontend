import { useEffect, useState } from 'react';

import Modal from './Modal.jsx';
import RegisterUser from './RegisterUser.jsx';
import { deleteUser, fetchUsers } from '../http.js';

export default function Users({ selectedUser, onUserChange }) {
  const [users, setUsers] = useState([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetchUsers()
      .then((fetchedUsers) => {
        if (!cancelled) setUsers(fetchedUsers);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleSelect(event) {
    const user = users.find((item) => item.id === event.target.value);
    onUserChange(user ?? null);
  }

  async function handleDelete() {
    if (!selectedUser) return;

    const confirmed = window.confirm(
      `¿Eliminar a ${selectedUser.name} y todos sus lugares guardados?`
    );

    if (!confirmed) return;

    setError(null);

    try {
      await deleteUser(selectedUser.id);
      setUsers((currentUsers) =>
        currentUsers.filter((user) => user.id !== selectedUser.id)
      );
      onUserChange(null);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function handleUserCreated(user) {
    setUsers((currentUsers) => [...currentUsers, user]);
    onUserChange(user);
    setIsRegistering(false);
  }

  return (
    <>
      <section className="panel">
        <label htmlFor="user-select">Usuario</label>

        <div className="panel-row">
          <select
            id="user-select"
            value={selectedUser?.id ?? ''}
            onChange={handleSelect}
          >
            <option value="">Elige un usuario</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>

          {selectedUser && (
            <button type="button" className="button" onClick={handleDelete}>
              Eliminar usuario
            </button>
          )}
        </div>

        <button
          type="button"
          className="button button-primary"
          onClick={() => setIsRegistering(true)}
        >
          Crear usuario
        </button>

        {error && <p className="status-error">{error}</p>}
      </section>

      <Modal open={isRegistering} onClose={() => setIsRegistering(false)}>
        {isRegistering && (
          <RegisterUser
            onUserCreated={handleUserCreated}
            onClose={() => setIsRegistering(false)}
          />
        )}
      </Modal>
    </>
  );
}
