
import { useEffect, useState } from 'react';
import {
  Search,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ShieldCheck,
  Phone,
  ArrowLeft,
  CheckCircle2,
  X
} from 'lucide-react';

import { api } from './api';

const emptyForm = {
  name: '',
  breed: '',
  age: '',
  sex: 'Macho',
  price: '',
  location: '',
  description: '',
  imageUrl: '',
  whatsapp: '',
  status: 'AVAILABLE'
};

const money = (value) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(Number(value) || 0);

function App() {
  const [horses, setHorses] = useState([]);
  const [search, setSearch] = useState('');
  const [sex, setSex] = useState('ALL');
  const [view, setView] = useState('home');
  const [selected, setSelected] = useState(null);

  const [token, setToken] = useState(
    localStorage.getItem('hm_token') || ''
  );

  const [email, setEmail] = useState(
    localStorage.getItem('hm_email') || ''
  );

  const [login, setLogin] = useState({
    email: '',
    password: ''
  });

  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadHorses() {
    try {
      const params = new URLSearchParams({
        search,
        sex,
        status: view === 'admin' ? 'ALL' : 'AVAILABLE'
      });

      const data = await api.horses(`?${params}`);
      setHorses(data);
    } catch (error) {
      setNotice(error.message || 'No se pudieron cargar los caballos.');
    }
  }

  useEffect(() => {
    loadHorses();
  }, [search, sex, view]);

  const openDetail = async (id) => {
    try {
      const data = await api.horse(id);
      setSelected(data);
      setView('detail');
      window.scrollTo(0, 0);
    } catch (error) {
      setNotice(error.message);
    }
  };

  const doLogin = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      const data = await api.login(login.email, login.password);

      setToken(data.token);
      setEmail(data.email);

      localStorage.setItem('hm_token', data.token);
      localStorage.setItem('hm_email', data.email);

      setView('admin');
      setNotice('Bienvenido al panel administrador.');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  };

  const logout = () => {
    setToken('');
    setEmail('');

    localStorage.removeItem('hm_token');
    localStorage.removeItem('hm_email');

    setView('home');
    setNotice('Sesión cerrada correctamente.');
  };

  const saveHorse = async (e) => {
    e.preventDefault();
    setBusy(true);

    const data = {
      ...form,
      age: Number(form.age),
      price: Number(form.price)
    };

    try {
      if (editing) {
        await api.update(editing, data, token);
      } else {
        await api.create(data, token);
      }

      setForm(emptyForm);
      setEditing(null);
      setView('admin');
      setNotice('Publicación guardada correctamente.');

      await loadHorses();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  };

  const editHorse = (horse) => {
    setEditing(horse.id);

    setForm({
      ...horse,
      price: String(horse.price),
      age: String(horse.age),
      imageUrl: horse.imageUrl || '',
      whatsapp: horse.whatsapp || ''
    });

    setView('form');
    window.scrollTo(0, 0);
  };

  const deleteHorse = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta publicación?')) {
      return;
    }

    try {
      await api.remove(id, token);
      setNotice('Publicación eliminada correctamente.');
      await loadHorses();
    } catch (error) {
      setNotice(error.message);
    }
  };

  const markSold = async (horse) => {
    try {
      await api.update(
        horse.id,
        {
          status: horse.status === 'SOLD' ? 'AVAILABLE' : 'SOLD'
        },
        token
      );

      setNotice('Estado actualizado correctamente.');
      await loadHorses();
    } catch (error) {
      setNotice(error.message);
    }
  };

  const whatsappLink = (number, name) => {
    const phone = (number || '').replace(/\D/g, '');

    return `https://wa.me/${phone}?text=${encodeURIComponent(
      `Hola, estoy interesado/a en el caballo ${name} que vi en HorseMarket.`
    )}`;
  };

  return (
    <div className="app">

      <header className="topbar">
        <button
          className="brand"
          onClick={() => {
            setView('home');
            setSelected(null);
          }}
        >
          <span className="brand-mark">H</span>

          <span>
            HORSE<span className="brand-light">MARKET</span>
            <small>CONEXIÓN ENTRE CABALLOS Y PERSONAS</small>
          </span>
        </button>

        <nav>
          <button onClick={() => {
            setView('home');
            setSelected(null);
          }}>
            Explorar
          </button>

          <button onClick={() => setView(token ? 'admin' : 'login')}>
            {token ? 'Administración' : 'Acceso admin'}
          </button>
        </nav>
      </header>

      {notice && (
        <div className="notice">
          <span>{notice}</span>
          <button onClick={() => setNotice('')}>
            <X size={16} />
          </button>
        </div>
      )}

      {view === 'home' && (
        <>
          <section className="hero">
            <div className="hero-content">
              <span className="eyebrow">
                <span className="dot" />
                EL LUGAR DONDE COMIENZA UNA GRAN HISTORIA
              </span>

              <h1>
                Encuentra tu
                <br />
                <em>próximo compañero.</em>
              </h1>

              <p>
                Descubre caballos increíbles y encuentra el indicado para ti.
              </p>

              <button
                className="primary-btn"
                onClick={() =>
                  document.getElementById('catalogo')?.scrollIntoView({
                    behavior: 'smooth'
                  })
                }
              >
                Explorar caballos <span>↗</span>
              </button>
            </div>

            <div className="hero-note">
              <span>01 / 03</span>
              <div />
              <span>CALIDAD · CONFIANZA · PASIÓN</span>
            </div>
          </section>

          <main id="catalogo" className="catalog section-wrap">
            <div className="section-heading">
              <div>
                <span className="eyebrow dark">SELECCIÓN DESTACADA</span>
                <h2>Caballos disponibles</h2>
                <p>Encuentra opciones para tu próxima aventura.</p>
              </div>

              <span className="count">
                {horses.length.toString().padStart(2, '0')} PUBLICACIONES
              </span>
            </div>

            <div className="filters">
              <div className="searchbox">
                <Search size={18} />

                <input
                  placeholder="Buscar por nombre, raza o ubicación..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={sex}
                onChange={(e) => setSex(e.target.value)}
              >
                <option value="ALL">Todos</option>
                <option value="Macho">Macho</option>
                <option value="Hembra">Hembra</option>
              </select>
            </div>

            <div className="horse-grid">
              {horses.map((h) => (
                <article className="horse-card" key={h.id}>
                  <button
                    className="photo-button"
                    onClick={() => openDetail(h.id)}
                  >
                    <img
                      src={
                        h.imageUrl ||
                        'https://images.unsplash.com/photo-1534307671554-0c8c1f7f3a5a?auto=format&fit=crop&w=1000&q=80'
                      }
                      alt={h.name}
                    />

                    <span className="available-tag">DISPONIBLE</span>
                  </button>

                  <div className="card-body">
                    <div className="card-meta">
                      <span>{h.breed}</span>
                      <span>{h.age} AÑOS</span>
                    </div>

                    <button
                      className="horse-name"
                      onClick={() => openDetail(h.id)}
                    >
                      {h.name}
                    </button>

                    <div className="location">
                      <MapPin size={14} />
                      {h.location}
                    </div>

                    <div className="card-bottom">
                      <strong>{money(h.price)}</strong>

                      <button
                        className="arrow-btn"
                        onClick={() => openDetail(h.id)}
                      >
                        ↗
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {horses.length === 0 && (
              <div className="empty">
                <span>🐎</span>
                <h3>No encontramos caballos</h3>
                <p>Prueba con otra búsqueda o cambia los filtros.</p>
              </div>
            )}
          </main>
        </>
      )}

      {view === 'detail' && selected && (
        <main className="section-wrap detail-page">
          <button
            className="back-btn"
            onClick={() => setView('home')}
          >
            <ArrowLeft size={17} />
            Volver al catálogo
          </button>

          <div className="detail-grid">
            <img
              className="detail-image"
              src={
                selected.imageUrl ||
                'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=1200&q=80'
              }
              alt={selected.name}
            />

            <div className="detail-info">
              <span className="eyebrow dark">PUBLICACIÓN HORSEMARKET</span>

              <h1>{selected.name}</h1>
              <p className="detail-breed">{selected.breed}</p>

              <h2>{money(selected.price)}</h2>

              <div className="facts">
                <span><b>Edad</b>{selected.age} años</span>
                <span><b>Sexo</b>{selected.sex}</span>
                <span><b>Ubicación</b>{selected.location}</span>
              </div>

              <h3>Sobre este caballo</h3>
              <p className="description">{selected.description}</p>

              {selected.whatsapp ? (
                <a
                  className="primary-btn whatsapp"
                  href={whatsappLink(selected.whatsapp, selected.name)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Phone size={18} />
                  Consultar por WhatsApp
                </a>
              ) : (
                <p className="muted">
                  El vendedor no ha agregado un número de contacto.
                </p>
              )}
            </div>
          </div>
        </main>
      )}

      {view === 'login' && (
        <main className="auth-wrap">
          <form className="auth-card" onSubmit={doLogin}>
            <ShieldCheck size={34} />

            <span className="eyebrow dark">ZONA PRIVADA</span>
            <h2>Panel administrador</h2>

            <p>
              Ingresa con las credenciales configuradas en el servidor.
            </p>

            <label>
              Correo
              <input
                type="email"
                required
                value={login.email}
                onChange={(e) =>
                  setLogin({ ...login, email: e.target.value })
                }
              />
            </label>

            <label>
              Contraseña
              <input
                type="password"
                required
                value={login.password}
                onChange={(e) =>
                  setLogin({ ...login, password: e.target.value })
                }
              />
            </label>

            <button className="primary-btn full" disabled={busy}>
              {busy ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>
        </main>
      )}

      {view === 'admin' && token && (
        <main className="section-wrap admin-page">
          <div className="admin-heading">
            <div>
              <span className="eyebrow dark">GESTIÓN DE INVENTARIO</span>
              <h2>Administrar caballos</h2>
              <p>Sesión: {email}</p>
            </div>

            <div className="admin-actions">
              <button className="outline-btn" onClick={logout}>
                <LogOut size={16} />
                Salir
              </button>

              <button
                className="primary-btn"
                onClick={() => {
                  setEditing(null);
                  setForm(emptyForm);
                  setView('form');
                }}
              >
                <Plus size={18} />
                Añadir caballo
              </button>
            </div>
          </div>

          <div className="admin-list">
            {horses.map((h) => (
              <div className="admin-row" key={h.id}>
                <img
                  src={
                    h.imageUrl ||
                    'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=300&q=80'
                  }
                  alt={h.name}
                />

                <div className="admin-horse">
                  <b>{h.name}</b>
                  <span>{h.breed} · {h.location}</span>
                </div>

                <strong>{money(h.price)}</strong>

                <span className={h.status === 'SOLD' ? 'sold' : 'status'}>
                  {h.status === 'SOLD' ? 'VENDIDO' : 'DISPONIBLE'}
                </span>

                <div className="row-actions">
                  <button title="Editar" onClick={() => editHorse(h)}>
                    <Pencil size={17} />
                  </button>

                  <button
                    title="Marcar vendido/disponible"
                    onClick={() => markSold(h)}
                  >
                    <CheckCircle2 size={17} />
                  </button>

                  <button
                    title="Eliminar"
                    onClick={() => deleteHorse(h.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {view === 'form' && token && (
        <main className="section-wrap form-page">
          <button
            className="back-btn"
            onClick={() => setView('admin')}
          >
            <ArrowLeft size={17} />
            Volver
          </button>

          <div className="form-card">
            <span className="eyebrow dark">INVENTARIO</span>

            <h2>
              {editing ? 'Editar publicación' : 'Publicar un caballo'}
            </h2>

            <form onSubmit={saveHorse} className="horse-form">
              <label>
                Nombre del caballo *
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                />
              </label>

              <label>
                Raza *
                <input
                  required
                  value={form.breed}
                  onChange={(e) =>
                    setForm({ ...form, breed: e.target.value })
                  }
                />
              </label>

              <label>
                Edad (años) *
                <input
                  required
                  type="number"
                  min="0"
                  max="50"
                  value={form.age}
                  onChange={(e) =>
                    setForm({ ...form, age: e.target.value })
                  }
                />
              </label>

              <label>
                Sexo *
                <select
                  value={form.sex}
                  onChange={(e) =>
                    setForm({ ...form, sex: e.target.value })
                  }
                >
                  <option>Macho</option>
                  <option>Hembra</option>
                </select>
              </label>

              <label>
                Precio en pesos (COP) *
                <input
                  required
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                />
              </label>

              <label>
                Ubicación *
                <input
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                />
              </label>

              <label className="wide">
                URL de la fotografía
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                />
              </label>

              <label>
                WhatsApp (con indicativo, ej. 573001234567)
                <input
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm({ ...form, whatsapp: e.target.value })
                  }
                />
              </label>

              <label>
                Estado
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                >
                  <option value="AVAILABLE">Disponible</option>
                  <option value="SOLD">Vendido</option>
                </select>
              </label>

              <label className="wide">
                Descripción *
                <textarea
                  required
                  rows="4"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </label>

              <button
                className="primary-btn wide"
                disabled={busy}
              >
                {busy ? 'Guardando...' : 'Guardar publicación'}
              </button>
            </form>
          </div>
        </main>
      )}

      <footer>
        <div className="footer-brand">
          HORSE<span>MARKET</span>
        </div>

        <p>Hecho para quienes sienten pasión por los caballos.</p>

        <span>
          © {new Date().getFullYear()} HorseMarket · Proyecto personal
        </span>
      </footer>

    </div>
  );
}

export default App;
