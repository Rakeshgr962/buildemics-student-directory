import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const SEED_EMAIL_DOMAIN = "@seed.buildemics.test";
const LOCAL_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "::1",
  "host.docker.internal",
]);

interface SeedResearchItem {
  title: string;
  question: string;
  description: string;
  methods: string[];
}

interface SeedProjectItem {
  title: string;
  description: string;
  url: string | null;
  role: string | null;
}

interface SeedProfileLinks {
  github: string | null;
  linkedin: string | null;
  portfolio: string | null;
  scholar: string | null;
}

export interface SeedStudentSpec {
  email: string;
  name: string;
  slug: string;
  school: string;
  grade: string;
  headline: string;
  summary: string;
  skills: string[];
  research: SeedResearchItem[];
  projects: SeedProjectItem[];
  links: SeedProfileLinks;
  is_researcher: boolean;
  published_at: string;
}

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export const SEED_STUDENTS: SeedStudentSpec[] = [
  {
    email: "maya.lindqvist.seed@seed.buildemics.test",
    name: "Maya Lindqvist",
    slug: "maya-lindqvist-climate-science",
    school: "Crestview Preparatory Academy",
    grade: "Grade 11",
    headline: "Modeling urban heat-island mitigation using open satellite thermal imagery",
    summary:
      "Investigating how street-level tree canopy density affects surface temperatures across residential neighborhoods using public Landsat thermal bands and Python spatial analysis.",
    skills: ["Python", "QGIS", "Remote Sensing", "Statistical Modeling"],
    research: [
      {
        title: "Urban Heat-Island Canopy Effects",
        question: "Which neighborhood tree-cover thresholds produce measurable cooling in summer thermal imagery?",
        description: "Comparing Landsat 8 surface temperature layers against municipal canopy maps.",
        methods: ["Landsat Thermal Analysis", "Spatial Regression"],
      },
    ],
    projects: [
      {
        title: "HeatMap Microclimate Explorer",
        description: "Reproducible Python notebook pipeline correlating canopy cover with summer land-surface temperatures.",
        url: "https://example.org/projects/heatmap-microclimate",
        role: "Lead Author",
      },
    ],
    links: {
      github: "https://example.org/maya-lindqvist",
      linkedin: null,
      portfolio: "https://example.com/maya-lindqvist-climate",
      scholar: null,
    },
    is_researcher: true,
    published_at: daysAgoIso(1),
  },
  {
    email: "arjun.mehta.seed@seed.buildemics.test",
    name: "Arjun Mehta",
    slug: "arjun-mehta-machine-learning",
    school: "Northwood STEM High School",
    grade: "Grade 12",
    headline: "Evaluating calibration drift in compact vision models under low-light noise",
    summary:
      "Studying how lightweight convolutional and transformer architectures maintain confidence calibration when tested on synthetic low-light benchmarks for edge deployment.",
    skills: ["PyTorch", "Python", "Model Calibration", "Computer Vision"],
    research: [
      {
        title: "Low-Light Confidence Calibration",
        question: "How does temperature scaling hold up across varying sensor noise levels on compact classifiers?",
        description: "Evaluating Expected Calibration Error across corrupted image benchmarks.",
        methods: ["PyTorch", "Temperature Scaling", "ECE Evaluation"],
      },
    ],
    projects: [
      {
        title: "TinyCalib Benchmark",
        description: "Open benchmark suite measuring calibration drift across quantized vision backbones.",
        url: "https://example.org/projects/tinycalib",
        role: "Primary Researcher",
      },
    ],
    links: {
      github: "https://example.org/arjun-mehta",
      linkedin: null,
      portfolio: null,
      scholar: "https://example.org/scholar/arjun-mehta",
    },
    is_researcher: true,
    published_at: daysAgoIso(2),
  },
  {
    email: "clara.alvarez.seed@seed.buildemics.test",
    name: "Clara Alvarez",
    slug: "clara-alvarez-genomics",
    school: "Meadowbrook Charter High",
    grade: "Grade 11",
    headline: "Comparing k-mer assembly accuracy for environmental metagenomic water samples",
    summary:
      "Exploring lightweight sequence-clustering workflows to classify freshwater microbial communities from public short-read datasets without heavy cluster compute.",
    skills: ["Bioinformatics", "Python", "R", "Sequence Analysis"],
    research: [
      {
        title: "Freshwater Metagenomic Assembly",
        question: "What k-mer size balances contig continuity and taxonomic precision in low-depth samples?",
        description: "Benchmarking open de Bruijn graph assemblers on synthetic freshwater reads.",
        methods: ["De Bruijn Graphs", "Taxonomic Binning"],
      },
    ],
    projects: [
      {
        title: "StreamSeq Bench",
        description: "Containerized workflow comparing short-read assembly quality metrics on simulated pond water.",
        url: "https://example.org/projects/streamseq",
        role: "Student Investigator",
      },
    ],
    links: {
      github: "https://example.org/clara-alvarez",
      linkedin: null,
      portfolio: null,
      scholar: null,
    },
    is_researcher: true,
    published_at: daysAgoIso(3),
  },
  {
    email: "ethan.brooks.seed@seed.buildemics.test",
    name: "Ethan Brooks",
    slug: "ethan-brooks-robotics",
    school: "Harborview Technical High",
    grade: "Grade 10",
    headline: "Designing low-cost optical flow stabilization for indoor educational rovers",
    summary:
      "Building and testing PID control loops paired with downward-facing optical sensors so small classroom rovers hold straight paths across uneven floors.",
    skills: ["C++", "Arduino", "PID Control", "CAD"],
    research: [
      {
        title: "Optical Odometry Drift Reduction",
        question: "Can sensor fusion between wheel encoders and optical flow halve heading drift on tile floors?",
        description: "Testing complementary filtering on a 3D-printed differential-drive chassis.",
        methods: ["Complementary Filtering", "Benchtop Telemetry"],
      },
    ],
    projects: [
      {
        title: "OpenRover Stabilizer",
        description: "Firmware and CAD files for a low-cost school robotics odometry module.",
        url: "https://example.org/projects/openrover",
        role: "Hardware & Firmware",
      },
    ],
    links: {
      github: "https://example.org/ethan-brooks",
      linkedin: null,
      portfolio: null,
      scholar: null,
    },
    is_researcher: false,
    published_at: daysAgoIso(4),
  },
  {
    email: "sora.kim.seed@seed.buildemics.test",
    name: "Sora Kim",
    slug: "sora-kim-neuroscience",
    school: "Alderwood Day School",
    grade: "Grade 12",
    headline: "Analyzing open EEG sleep-spindle patterns with wavelet time-frequency transforms",
    summary:
      "Investigating automated signal-processing pipelines on public polysomnography recordings to detect sleep-spindle bursts and filter muscle artifacts.",
    skills: ["Python", "MNE-Python", "Signal Processing", "Data Visualization"],
    research: [
      {
        title: "Automated Sleep-Spindle Detection",
        question: "How sensitive are wavelet-threshold detectors to electrode placement variability across subjects?",
        description: "Evaluating detector precision against public annotated sleep-stage recordings.",
        methods: ["Wavelet Transform", "Bandpass Filtering"],
      },
    ],
    projects: [
      {
        title: "SpindleView Notebook",
        description: "Interactive diagnostic plots for inspecting candidate sleep-spindle events in public EDF files.",
        url: "https://example.org/projects/spindleview",
        role: "Author",
      },
    ],
    links: {
      github: "https://example.org/sora-kim",
      linkedin: null,
      portfolio: "https://example.com/sora-kim-neuro",
      scholar: null,
    },
    is_researcher: false,
    published_at: daysAgoIso(5),
  },
  {
    email: "liam.vance.seed@seed.buildemics.test",
    name: "Liam Vance",
    slug: "liam-vance-economics",
    school: "Westbridge High School",
    grade: "Grade 11",
    headline: "Studying municipal transit frequency changes and local retail foot-traffic trends",
    summary:
      "Using public census tracts and transit schedule archives to examine how bus headway reductions correlate with small-business activity in suburban corridors.",
    skills: ["R", "Econometrics", "Difference-in-Differences", "SQL"],
    research: [
      {
        title: "Transit Headways and Local Commerce",
        question: "Do off-peak bus frequency improvements measurably change weekend foot-traffic indices?",
        description: "Applying panel regression models to public regional transit datasets.",
        methods: ["Panel Regression", "Difference-in-Differences"],
      },
    ],
    projects: [
      {
        title: "CorridorTransit Panel",
        description: "Cleaned public GTFS headway archive paired with R replication scripts.",
        url: "https://example.org/projects/corridor-transit",
        role: "Researcher",
      },
    ],
    links: {
      github: "https://example.org/liam-vance",
      linkedin: null,
      portfolio: null,
      scholar: null,
    },
    is_researcher: false,
    published_at: daysAgoIso(6),
  },
  {
    email: "tessa.park.seed@seed.buildemics.test",
    name: "Tessa Park",
    slug: "tessa-park-astronomy",
    school: "Pinecrest Science Academy",
    grade: "Grade 9",
    headline: "Detecting eclipsing binary candidates in public TESS light-curve archives",
    summary:
      "Writing Python scripts to fold and inspect public photometric time series from space-telescope sectors to flag periodic stellar brightness dips.",
    skills: ["Python", "Astropy", "Time-Series Analysis", "Photometry"],
    research: [
      {
        title: "Period-Folding TESS Light Curves",
        question: "How effectively can box-least-squares folding separate grazing binaries from starspot rotation?",
        description: "Inspecting phase-folded light curves from public TESS sector releases.",
        methods: ["Box Least Squares", "Phase Folding"],
      },
    ],
    projects: [
      {
        title: "LightCurve Scanner",
        description: "Beginner-friendly Python pipeline for inspecting periodic dips in public TESS FITS files.",
        url: "https://example.org/projects/lightcurve-scanner",
        role: "Creator",
      },
    ],
    links: {
      github: "https://example.org/tessa-park",
      linkedin: null,
      portfolio: null,
      scholar: null,
    },
    is_researcher: false,
    published_at: daysAgoIso(7),
  },
  {
    email: "omar.haddad.seed@seed.buildemics.test",
    name: "Omar Haddad",
    slug: "omar-haddad-materials-science",
    school: "Oakdale Secondary School",
    grade: "Grade 10",
    headline: "Testing biodegradable starch-cellulose films for moisture-barrier stability",
    summary:
      "Measuring tensile strength and water-vapor transmission across glycerin-plasticized starch films reinforced with plant-derived cellulose fibers in school lab trials.",
    skills: ["Materials Testing", "Experimental Design", "Excel", "Python"],
    research: [
      {
        title: "Cellulose-Reinforced Biofilms",
        question: "What cellulose fiber ratio maximizes dry tensile strength without making films brittle?",
        description: "Controlled drying and mass-loss moisture-barrier trials in a school chemistry lab.",
        methods: ["Gravimetric Moisture Testing", "ANOVA"],
      },
    ],
    projects: [
      {
        title: "BioFilm Lab Dataset",
        description: "Structured measurements of film thickness, humidity uptake, and failure load across 24 samples.",
        url: "https://example.org/projects/biofilm-dataset",
        role: "Lab Lead",
      },
    ],
    links: {
      github: null,
      linkedin: null,
      portfolio: "https://example.com/omar-haddad-materials",
      scholar: null,
    },
    is_researcher: false,
    published_at: daysAgoIso(8),
  },
  {
    email: "priya.nair.seed@seed.buildemics.test",
    name: "Priya Nair",
    slug: "priya-nair-public-health",
    school: "Riverstone High School",
    grade: "Grade 12",
    headline: "Mapping school-district air-quality advisories and asthma ER visit trends",
    summary:
      "Correlating public county PM2.5 monitoring archives with seasonal respiratory health indicators to evaluate neighborhood exposure disparities.",
    skills: ["R", "Epidemiology", "GIS", "Public Health Data"],
    research: [
      {
        title: "Seasonal PM2.5 Exposure Patterns",
        question: "How strongly do wildfire-smoke PM2.5 spikes lag county respiratory emergency-visit rates?",
        description: "Distributed-lag analysis on open EPA air-quality and public health surveillance tables.",
        methods: ["Time-Series Regression", "Spatial Mapping"],
      },
    ],
    projects: [
      {
        title: "CleanAir County Atlas",
        description: "Reproducible R Markdown report visualizing multi-year county PM2.5 exceedance days.",
        url: "https://example.org/projects/cleanair-atlas",
        role: "Lead Analyst",
      },
    ],
    links: {
      github: "https://example.org/priya-nair",
      linkedin: null,
      portfolio: null,
      scholar: null,
    },
    is_researcher: false,
    published_at: daysAgoIso(9),
  },
];

function parseEnvFile(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, "utf8");
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function loadSeedEnv(): { supabaseUrl: string; serviceRoleKey: string } {
  const envBase = parseEnvFile(path.resolve(process.cwd(), ".env"));
  const envLocal = parseEnvFile(path.resolve(process.cwd(), ".env.local"));
  const merged = { ...envBase, ...envLocal };

  const supabaseUrl =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    merged.SUPABASE_URL ||
    merged.NEXT_PUBLIC_SUPABASE_URL;

  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    merged.SUPABASE_SERVICE_ROLE_KEY ||
    merged.SUPABASE_SECRET_KEY;

  if (!supabaseUrl) {
    throw new Error("Missing SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL).");
  }
  if (!serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY)."
    );
  }

  return { supabaseUrl, serviceRoleKey };
}

function assertSeedGuard(supabaseUrl: string): void {
  const hasConfirm = process.argv.includes("--confirm");
  let parsed: URL;
  try {
    parsed = new URL(supabaseUrl);
  } catch {
    throw new Error("Invalid SUPABASE_URL.");
  }

  const isLocal = LOCAL_HOSTNAMES.has(parsed.hostname.toLowerCase());
  if (!isLocal) {
    if (process.env.ALLOW_PRODUCTION_SEED !== "true" || !hasConfirm) {
      throw new Error(
        "Production/remote guard: both ALLOW_PRODUCTION_SEED=true and --confirm are required to seed a non-local Supabase project."
      );
    }
  } else if (!hasConfirm) {
    throw new Error("Pass --confirm to execute the seed script.");
  }
}

function validateSpecs(specs: SeedStudentSpec[]): void {
  if (specs.length !== 9) {
    throw new Error(`Expected 9 seed students, found ${specs.length}.`);
  }
  const researchers = specs.filter((s) => s.is_researcher).length;
  if (researchers !== 3) {
    throw new Error(`Expected 3 researchers, found ${researchers}.`);
  }
  for (const s of specs) {
    if (!s.email.endsWith(SEED_EMAIL_DOMAIN)) {
      throw new Error(`Seed email must end with ${SEED_EMAIL_DOMAIN}: ${s.email}`);
    }
    if (s.headline.length > 120) {
      throw new Error(`Headline > 120 chars for ${s.email}`);
    }
    if (s.summary.length > 400) {
      throw new Error(`Summary > 400 chars for ${s.email}`);
    }
    if (s.skills.length < 3 || s.skills.length > 5) {
      throw new Error(`Skills count must be 3-5 for ${s.email}`);
    }
  }
}

async function main() {
  validateSpecs(SEED_STUDENTS);
  const { supabaseUrl, serviceRoleKey } = loadSeedEnv();

  console.log(`Target Supabase URL: ${supabaseUrl}`);
  assertSeedGuard(supabaseUrl);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const existingByEmail = new Map<string, string>();
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 1000,
    });
    if (error) throw new Error(`Failed to list users: ${error.message}`);
    for (const user of data.users) {
      if (user.email && user.email.toLowerCase().endsWith(SEED_EMAIL_DOMAIN)) {
        existingByEmail.set(user.email.toLowerCase(), user.id);
      }
    }
    if (data.users.length < 1000) break;
    page += 1;
  }

  let existingUsersReused = 0;
  let newUsersCreated = 0;
  let profilesUpserted = 0;
  let researcherProfiles = 0;
  let nonResearcherProfiles = 0;
  const failures: string[] = [];

  for (const student of SEED_STUDENTS) {
    try {
      const key = student.email.toLowerCase();
      let userId = existingByEmail.get(key);

      if (userId) {
        existingUsersReused += 1;
      } else {
        const randomPassword = crypto.randomBytes(24).toString("base64url");
        const { data: created, error: createErr } =
          await supabase.auth.admin.createUser({
            email: student.email,
            password: randomPassword,
            email_confirm: true,
            user_metadata: { full_name: student.name },
          });
        if (createErr || !created.user) {
          throw new Error(createErr?.message ?? "createUser returned no user");
        }
        userId = created.user.id;
        existingByEmail.set(key, userId);
        newUsersCreated += 1;
      }

      const { error: upsertErr } = await supabase.from("profiles").upsert(
        {
          id: userId,
          slug: student.slug,
          name: student.name,
          school: student.school,
          grade: student.grade,
          headline: student.headline,
          summary: student.summary,
          skills: student.skills,
          research: student.research,
          projects: student.projects,
          links: student.links,
          status: "published",
          public_consent: true,
          is_public: true,
          is_researcher: student.is_researcher,
          hidden_fields: [],
          published_at: student.published_at,
        },
        { onConflict: "id" }
      );

      if (upsertErr) throw new Error(upsertErr.message);

      profilesUpserted += 1;
      if (student.is_researcher) researcherProfiles += 1;
      else nonResearcherProfiles += 1;
    } catch (err) {
      failures.push(`${student.email}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  console.log("Seed Report");
  console.log(`- Existing users reused: ${existingUsersReused}`);
  console.log(`- New users created: ${newUsersCreated}`);
  console.log(`- Profiles upserted: ${profilesUpserted}`);
  console.log(`- Researcher profiles: ${researcherProfiles}`);
  console.log(`- Non-researcher profiles: ${nonResearcherProfiles}`);
  console.log(`- Failures: ${failures.length}`);
  if (failures.length > 0) {
    for (const f of failures) console.error(`  * ${f}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Seed aborted:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
