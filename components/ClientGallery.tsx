import { useLang } from '../lib/i18n';
import '../client-gallery.css';

// The client wall at unboundhq.io. Keep the order and the combined Sui entry.
const clients = [
  ['NVIDIA', 'nvidia.svg', 'symbol'],
  ['Solana', 'solana.svg', 'symbol'],
  ['Mysten Labs and Sui', 'sui.svg', 'symbol'],
  ['Groq', 'groq.svg'],
  ['Polkadot', 'polkadot.svg', 'symbol'],
  ['Aptos', 'aptos.svg'],
  ['Selección Argentina de Fútbol', 'argentina.svg', 'symbol'],
  ['Nansen', 'nansen.svg', 'wide'],
  ['DWF Labs', 'dwf-labs.svg'],
  ['Grupo Viamar', 'grupo-viamar.png', 'wide'],
  ['Unstoppable Domains', 'unstoppable-domains.svg', 'wide'],
  ['CUDIS', 'cudis.png'],
  ['Mostaza', 'mostaza.svg'],
  ['Aleph.im', 'aleph.svg'],
  ['Sapien', 'sapien.svg'],
  ['Rappi', 'rappi.svg', 'compact'],
  ['SpaceDev', 'spacedev.png'],
] as const;

export function ClientGallery() {
  const es = useLang() === 'es';
  const logos = clients.map(([name, file, size]) => (
    <li key={file}>
      <img src={`/clients/${file}`} alt={name} data-size={size} />
    </li>
  ));

  return (
    <section className="frame client-gallery">
      <h2>{es ? 'Algunas marcas a las que he ayudado' : 'Some of the brands I’ve helped'}</h2>
      <div className="client-gallery__window">
        <div className="client-gallery__track">
          <ul>{logos}</ul>
          <ul aria-hidden="true">{logos}</ul>
        </div>
      </div>
    </section>
  );
}
