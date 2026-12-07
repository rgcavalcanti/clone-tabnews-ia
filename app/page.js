import ConfettiOnLoad from "./confetti-on-load";
import styles from "./page.module.css";

const TABNEWS_URL = "https://www.tabnews.com.br";
const CONTENTS_API_URL = `${TABNEWS_URL}/api/v1/contents?strategy=new&page=1&per_page=1`;
const REVALIDATE_SECONDS = 3600;
const REQUEST_TIMEOUT_MS = 8000;

// A página é estática e regenerada a cada hora, então o TTFB não depende da
// latência da API do TabNews.
export const revalidate = 3600;

const numberFormatter = new Intl.NumberFormat("pt-BR");

async function getTotalContents() {
  try {
    const response = await fetch(CONTENTS_API_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const total = Number(response.headers.get("x-pagination-total-rows"));

    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const totalContents = await getTotalContents();

  return (
    <main className={styles.main}>
      <ConfettiOnLoad />
      <section className={styles.card}>
        <span className={styles.badge}>Em manutenção</span>
        <h1 className={styles.title}>Voltamos em breve</h1>
        <p className={styles.description}>
          Estamos neste exato momento reconstruindo o TabNews, um lugar na
          internet para quem trabalha com tecnologia e precisa consumir
          conteúdos com valor concreto.
        </p>
        <p className={styles.counter}>
          {totalContents === null ? (
            "Não foi possível carregar o total de conteúdos agora."
          ) : (
            <>
              Já são <strong>{numberFormatter.format(totalContents)}</strong>{" "}
              conteúdos publicados no TabNews.
            </>
          )}
        </p>
        <a
          className={styles.link}
          href={TABNEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Visitar o site oficial do TabNews
        </a>
      </section>
    </main>
  );
}
