import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

// Exemple de type pour un Canvas
interface CanvasSection {
  type: 'hero' | 'projects' | 'contact' | 'about' | 'gallery';
  content: Record<string, any>;
}

interface SiteData {
  subdomain: string;
  canvasId: string;
  canvasName: string;
  sections: CanvasSection[];
  styles: {
    primaryColor: string;
    fontFamily: string;
  };
}

// Dans un vrai projet, ceci viendrait de la base de données
async function getSiteData(subdomain: string): Promise<SiteData | null> {
  // TODO: Requête Prisma / Redis
  // Exemple mock
  if (subdomain === 'demo') {
    return {
      subdomain: 'demo',
      canvasId: 'portfolio-modern',
      canvasName: 'Portfolio Moderne',
      styles: {
        primaryColor: '#2563eb',
        fontFamily: 'Inter, sans-serif',
      },
      sections: [
        {
          type: 'hero',
          content: {
            title: 'Bienvenue sur mon site',
            subtitle: 'Un exemple de canvas portfolio',
            ctaText: 'Me contacter',
            ctaLink: '#contact',
          },
        },
        {
          type: 'about',
          content: {
            text: 'Ceci est un site généré via le SaaS avec un canvas prédéfini par l\'admin.',
          },
        },
      ],
    };
  }
  return null;
}

function asText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

export async function generateMetadata({
  params,
}: {
  params: { subdomain: string };
}): Promise<Metadata> {
  const site = await getSiteData(params.subdomain);

  if (!site) {
    return { title: 'Site introuvable' };
  }

  const hero = site.sections.find((section) => section.type === 'hero');
  const about = site.sections.find((section) => section.type === 'about');
  const heading =
    asText(hero?.content.title) ?? asText(about?.content.text) ?? site.canvasName;
  const description =
    asText(hero?.content.subtitle) ?? asText(about?.content.text) ?? site.canvasName;

  return {
    title: `${heading} | ${site.subdomain}`,
    description,
  };
}

export default async function SitePage({
  params,
}: {
  params: { subdomain: string };
}) {
  const site = await getSiteData(params.subdomain);

  if (!site) {
    notFound();
  }

  let hasPageHeading = false;

  return (
    <div
      style={
        {
          '--site-font': site.styles.fontFamily,
          '--primary': site.styles.primaryColor,
        } as CSSProperties
      }
      className="site min-h-screen"
    >
      <main>
        {site.sections.map((section, index) => {
          switch (section.type) {
            case 'hero': {
              const TitleTag = hasPageHeading ? 'h2' : 'h1';
              hasPageHeading = true;
              return (
                <section
                  key={index}
                  className="site-hero bg-gradient-to-br from-blue-50 to-white py-24 text-center"
                >
                  <TitleTag className="text-5xl font-bold mb-4">{section.content.title}</TitleTag>
                  <p className="text-xl text-gray-600 mb-8">{section.content.subtitle}</p>
                  <a
                    href={section.content.ctaLink}
                    className="site-cta inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700"
                  >
                    {section.content.ctaText}
                  </a>
                </section>
              );
            }
            case 'about': {
              const TitleTag = hasPageHeading ? 'h2' : 'h1';
              hasPageHeading = true;
              return (
                <section key={index} className="site-about py-16 px-4">
                  <TitleTag className="text-3xl font-bold mb-4">À propos</TitleTag>
                  <p className="text-lg text-gray-700">{section.content.text}</p>
                </section>
              );
            }
            default:
              return null;
          }
        })}
      </main>

      <footer className="border-t py-8 text-center text-sm text-gray-500">
        Site créé avec le SaaS — Canvas : {site.canvasName}
      </footer>
    </div>
  );
}
