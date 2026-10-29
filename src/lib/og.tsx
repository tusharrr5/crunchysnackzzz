import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { CACHE_TAGS } from "./data/tags";
import { SITE_URL } from "./env";

export const OG_SIZE = { width: 1200, height: 630 };

// Local assets don't depend on the request, so they are read once at module scope.
const fontBold = readFile(join(process.cwd(), "src/assets/fonts/Baloo2-800-latin.woff"));
const fontSemi = readFile(join(process.cwd(), "src/assets/fonts/Baloo2-600-latin.woff"));
const logo = readFile(join(process.cwd(), "public/brand/crunchy-snackzzz-logo-192.png")).then(
  (b) => `data:image/png;base64,${b.toString("base64")}`,
);

/** Loads a product image (local or remote, any format) and returns a PNG data URL Satori can draw. */
async function toPngDataUrl(src: string | null | undefined): Promise<string | null> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAGS.catalog);
  if (!src) return null;
  try {
    let input: Buffer;
    if (src.startsWith("/")) {
      input = await readFile(join(process.cwd(), "public", src)).catch(async () => {
        const res = await fetch(`${SITE_URL}${src}`, { signal: AbortSignal.timeout(5000) });
        return Buffer.from(await res.arrayBuffer());
      });
    } else {
      const res = await fetch(src, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      input = Buffer.from(await res.arrayBuffer());
    }
    const png = await sharp(input).resize(500, 500, { fit: "cover" }).png({ compressionLevel: 8 }).toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

interface OgInput {
  eyebrow: string;
  title: string;
  subtitle?: string | null;
  image?: string | null;
}

/** Branded 1200×630 social card shared by the site, categories and products. */
export async function renderOgImage({ eyebrow, title, subtitle, image }: OgInput) {
  const [bold, semi, logoSrc, imageSrc] = await Promise.all([fontBold, fontSemi, logo, toPngDataUrl(image)]);
  const titleSize = title.length > 28 ? 72 : title.length > 18 ? 84 : 96;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FBE3CF",
          backgroundImage: "radial-gradient(rgba(26,26,26,0.12) 2px, transparent 2px)",
          backgroundSize: "28px 28px",
          padding: 56,
          fontFamily: "Baloo",
          color: "#1A1A1A",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: imageSrc ? 40 : 0 }}>
          <div style={{ display: "flex" }}>
            <div
              style={{
                display: "flex",
                background: "#F5C04A",
                border: "4px solid #1A1A1A",
                borderRadius: 999,
                padding: "6px 22px",
                fontSize: 30,
                fontWeight: 600,
                boxShadow: "5px 5px 0 #1A1A1A",
              }}
            >
              {eyebrow}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: titleSize, fontWeight: 800, lineHeight: 1.02, marginTop: 28 }}>{title}</div>
          {subtitle ? (
            <div style={{ display: "flex", fontSize: 38, fontWeight: 600, color: "#A8236E", marginTop: 18, lineHeight: 1.15 }}>
              {subtitle}
            </div>
          ) : null}
          <div style={{ display: "flex", alignItems: "center", marginTop: "auto" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={84} height={84} alt="" />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 18 }}>
              <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>Crunchy Snackzzz</div>
              <div style={{ display: "flex", fontSize: 26, fontWeight: 600, color: "#17605F" }}>
                Homemade · No palm oil · Made to order
              </div>
            </div>
          </div>
        </div>
        {imageSrc ? (
          <div
            style={{
              display: "flex",
              width: 500,
              height: 500,
              alignSelf: "center",
              border: "6px solid #1A1A1A",
              borderRadius: 48,
              overflow: "hidden",
              boxShadow: "12px 12px 0 #1A1A1A",
              background: "#FFF7F0",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageSrc} width={500} height={500} alt="" style={{ objectFit: "cover" }} />
          </div>
        ) : null}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Baloo", data: bold, weight: 800, style: "normal" },
        { name: "Baloo", data: semi, weight: 600, style: "normal" },
      ],
    },
  );
}
