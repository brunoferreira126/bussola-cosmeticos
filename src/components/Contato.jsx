import "./contato.css";
import {
  FaWhatsapp,
  FaInstagram,
  FaTiktok,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPlayCircle
} from "react-icons/fa";

// Embed compartilhado pela loja e link de rota para abrir fora do site.
const LOJA_MAPS = "https://maps.app.goo.gl/y7YQYaisiHHpiMVQ8";
const LOJA_MAPA = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3979.974045396346!2d-38.31130901626639!3d-4.025708034291155!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7b89f8225d76209%3A0x68d898971080858f!2sB%C3%BAssola%20Cosmeticos%20e%20Acess%C3%B3rios!5e0!3m2!1spt-BR!2sbr!4v1793812560047!5m2!1spt-BR!2sbr";

export default function Contato() {
  return (
    <section className="contato" id="contato">
      <div className="contato-container">

        {/* INFORMAÇÕES */}
        <div className="contato-info">
          <h2>Fale Conosco</h2>

          <p>
            Celebre nosso aniversário e escolha seus presentes de Natal.
            Nossa equipe ajuda você a encontrar o perfume, presente ou acessório certo.
          </p>

          <div className="contato-links">
            <a
              href="https://wa.me/5585984241536"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaWhatsapp />
              <span> 85 98424-1536</span>
            </a>

            <a
              href="https://www.instagram.com/bussolacosmeticoseacessorios/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaInstagram />
              <span>@bussolacosmeticoseacessorios</span>
            </a>

            <a
              href="https://www.tiktok.com/@bssola.cosmticos?_r=1&_t=ZS-94AKv9oEbhv"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaTiktok />
              <span>Bussola Cosméticos</span>
            </a>

            <a
              href="https://k.kwai.com/u/@bussolacosmeticos/CcIARzX2"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaPlayCircle />
              <span>Bussola Cosméticos</span>
            </a>

            <a href="mailto:bussolacosmeticoseacessorios@outlook.com">
              <FaEnvelope />
              <span>contato@bussolacosmeticos.com</span>
            </a>
          </div>
        </div>

        {/* MAPA */}
        <div className="contato-mapa">
          <div className="mapa-header">
            <FaMapMarkerAlt aria-hidden="true" />
            <span>Onde Estamos</span>
          </div>
          <iframe
            src={LOJA_MAPA}
            width="600"
            height="450"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            title="Localização Bússola Cosméticos"
          />
          <p className="endereco-texto">
            Pindoretama - CE{" · "}
            <a href={LOJA_MAPS} target="_blank" rel="noopener noreferrer">
              Abrir no Google Maps
            </a>
          </p>
        </div>

      </div>
    </section>
  );
}
