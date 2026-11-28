
import { useState } from 'react';
import { Plus, Pill, Search, Trash2 } from 'lucide-react';

function Medications() {
  const [medications, setMedications] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    dose: '',
    absorption: '',
    elimination: '',
    volume: '',
    bioavailability: ''
  });

  const addMedication = (e) => {
    e.preventDefault();

    if (!form.name.trim()) return;

    setMedications(previous => [
      ...previous,
      { ...form, id: Date.now() }
    ]);

    setForm({
      name: '',
      dose: '',
      absorption: '',
      elimination: '',
      volume: '',
      bioavailability: ''
    });

    setShowForm(false);
  };

  const filtered = medications.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <span className="eyebrow">BASE DE DADOS</span>
          <h1>Medicamentos</h1>
          <p>Gerencie os parâmetros farmacocinéticos cadastrados.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} /> Novo medicamento
        </button>
      </div>

      {showForm && (
        <section className="content-card medication-form">
          <h2>Cadastrar medicamento</h2>

          <form onSubmit={addMedication}>
            <div className="form-grid">
              {[
                ['name', 'Nome do medicamento'],
                ['dose', 'Dose (mg)'],
                ['bioavailability', 'Biodisponibilidade'],
                ['volume', 'Volume de distribuição (L)'],
                ['absorption', 'Taxa de absorção (h⁻¹)'],
                ['elimination', 'Taxa de eliminação (h⁻¹)']
              ].map(([key, label]) => (
                <label className="input-field" key={key}>
                  <span>{label}</span>
                  <input
                    required
                    type={key === 'name' ? 'text' : 'number'}
                    step="any"
                    value={form[key]}
                    onChange={e =>
                      setForm(previous => ({
                        ...previous,
                        [key]: e.target.value
                      }))
                    }
                  />
                </label>
              ))}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancelar
              </button>
              <button type="submit" className="primary-button">
                Salvar medicamento
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Medicamentos cadastrados</h2>
            <p>{medications.length} registro(s)</p>
          </div>
        </div>

        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Buscar medicamento..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="empty-results">
            <Pill size={35} />
            <h3>Nenhum medicamento encontrado</h3>
            <p>Cadastre um medicamento para começar sua base de dados.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Medicamento</th>
                  <th>Dose</th>
                  <th>ka</th>
                  <th>ke</th>
                  <th>Vd</th>
                  <th>F</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(item => (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.dose} mg</td>
                    <td>{item.absorption}</td>
                    <td>{item.elimination}</td>
                    <td>{item.volume} L</td>
                    <td>{item.bioavailability}</td>
                    <td>
                      <button
                        className="icon-button delete-button"
                        aria-label="Excluir medicamento"
                        onClick={() =>
                          setMedications(previous =>
                            previous.filter(m => m.id !== item.id)
                          )
                        }
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Medications;
