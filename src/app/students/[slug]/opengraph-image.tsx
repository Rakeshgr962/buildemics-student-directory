import { ImageResponse } from "next/og";
import { fetchPublicProfileBySlug } from "@/lib/directory/public-queries";

export const alt = "Buildemics Student Profile";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

interface OpenGraphImageProps {
  params: Promise<{
    slug: string;
  }>;
}

function decodeSlug(rawSlug: string): string {
  try {
    return decodeURIComponent(rawSlug).trim();
  } catch {
    return rawSlug.trim();
  }
}

export default async function OpenGraphImage({ params }: OpenGraphImageProps) {
  const { slug } = await params;
  const profile = await fetchPublicProfileBySlug(decodeSlug(slug));

  if (!profile) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#F1F5F6",
            padding: "56px",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 28,
              fontWeight: 700,
              color: "#252829",
            }}
          >
            buildemics<span style={{ color: "#5C1FD0" }}>.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div
              style={{
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: "#5C1FD0",
              }}
            >
              STUDENT RESEARCH DIRECTORY
            </div>
            <div
              style={{
                fontSize: 52,
                fontWeight: 700,
                color: "#252829",
                lineHeight: 1.15,
              }}
            >
              Buildemics Student Directory
            </div>
          </div>
          <div
            style={{
              height: "10px",
              width: "100%",
              background: "linear-gradient(90deg, #2F1AA3 0%, #BA8CEE 100%)",
              borderRadius: "999px",
            }}
          />
        </div>
      ),
      { ...size }
    );
  }

  const displayName = profile.name ?? "Student Researcher";
  const affiliation = [profile.school, profile.grade]
    .filter((value): value is string => Boolean(value))
    .join(" · ");
  const headline =
    profile.headline ||
    profile.summary?.slice(0, 140) ||
    "High school student exploring independent research.";
  const visibleSkills = profile.skills.slice(0, 4);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F1F5F6",
          padding: "48px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            backgroundColor: "#FFFFFF",
            border: "1px solid #E3E5E8",
            borderRadius: "20px",
            padding: "44px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 26,
                fontWeight: 700,
                color: "#252829",
              }}
            >
              buildemics<span style={{ color: "#5C1FD0" }}>.</span>
            </div>

            {profile.isResearcher ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 18px",
                  borderRadius: "999px",
                  background:
                    "linear-gradient(115deg, #2F1AA3 15%, #BA8CEE 125%)",
                  color: "#FFFFFF",
                  fontSize: 18,
                  fontWeight: 600,
                }}
              >
                Buildemics Researcher
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div
              style={{
                fontSize: 48,
                fontWeight: 700,
                color: "#252829",
                lineHeight: 1.15,
              }}
            >
              {displayName}
            </div>
            {affiliation ? (
              <div style={{ fontSize: 22, color: "#687078" }}>{affiliation}</div>
            ) : null}
            <div
              style={{
                fontSize: 26,
                color: "#252829",
                lineHeight: 1.35,
                maxWidth: "980px",
              }}
            >
              {headline}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {visibleSkills.map((skill) => (
                <div
                  key={skill}
                  style={{
                    display: "flex",
                    padding: "6px 14px",
                    borderRadius: "999px",
                    backgroundColor: "#F4F2FF",
                    border: "1px solid #D7C6F5",
                    color: "#2F1AA3",
                    fontSize: 18,
                    fontWeight: 500,
                  }}
                >
                  {skill}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", fontSize: 18, color: "#687078" }}>
              {`/students/${profile.slug}`}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}

