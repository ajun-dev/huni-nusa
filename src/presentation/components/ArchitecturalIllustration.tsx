import type { ArchStyle, PropertyItem } from "@/domain/property/types";

interface ElevationSvgProps {
  readonly style: ArchStyle;
  readonly title: string;
}

export function ArchitecturalElevationSvg({ style, title }: ElevationSvgProps) {
  return (
    <svg
      viewBox="0 0 380 190"
      role="img"
      aria-label={`Ilustrasi elevasi arsitektur ${title}`}
      className="h-full w-full"
    >
      <rect
        width="380"
        height="190"
        fill={style === "villa" ? "#F0EBE1" : style === "loft" ? "#ECEAE4" : "#EFECE6"}
      />
      <rect x="0" y="154" width="380" height="36" fill="#E4DFD5" />
      <circle cx="322" cy="44" r="18" fill="#EEDCB8" opacity="0.7" />
      <rect
        x="42"
        y="108"
        width="10"
        height="46"
        rx="5"
        fill="#234E3F"
        opacity="0.25"
      />
      <circle cx="47" cy="96" r="22" fill="#234E3F" opacity="0.2" />

      {style === "courtyard" && (
        <>
          <rect
            x="88"
            y="76"
            width="204"
            height="78"
            fill="#FFFFFF"
            stroke="#191816"
            strokeWidth="1.5"
          />
          <rect
            x="162"
            y="42"
            width="116"
            height="46"
            fill="#FFFFFF"
            stroke="#191816"
            strokeWidth="1.5"
          />
          <rect x="78" y="70" width="224" height="9" rx="2" fill="#234E3F" />
          <rect x="152" y="36" width="136" height="8" rx="2" fill="#234E3F" />
          <rect
            x="104"
            y="96"
            width="54"
            height="58"
            fill="#D2E3DB"
            stroke="#191816"
            strokeWidth="1.2"
          />
          <rect x="174" y="96" width="34" height="58" fill="#8A6220" opacity="0.82" />
          <rect
            x="222"
            y="96"
            width="54"
            height="36"
            fill="#D2E3DB"
            stroke="#191816"
            strokeWidth="1.2"
          />
          <rect
            x="178"
            y="52"
            width="84"
            height="22"
            fill="#D2E3DB"
            stroke="#191816"
            strokeWidth="1.2"
          />
        </>
      )}

      {style === "japandi" && (
        <>
          <rect
            x="104"
            y="54"
            width="172"
            height="100"
            fill="#FAF8F4"
            stroke="#191816"
            strokeWidth="1.5"
          />
          <polygon
            points="92,56 190,22 288,56"
            fill="#234E3F"
            stroke="#191816"
            strokeWidth="1.4"
          />
          <rect
            x="120"
            y="72"
            width="60"
            height="82"
            fill="#D2E3DB"
            stroke="#191816"
            strokeWidth="1.2"
          />
          <rect x="196" y="72" width="10" height="82" fill="#8A6220" opacity="0.75" />
          <rect x="212" y="72" width="10" height="82" fill="#8A6220" opacity="0.75" />
          <rect x="228" y="72" width="10" height="82" fill="#8A6220" opacity="0.75" />
          <rect x="244" y="72" width="10" height="82" fill="#8A6220" opacity="0.75" />
        </>
      )}

      {style === "villa" && (
        <>
          <rect
            x="76"
            y="84"
            width="228"
            height="70"
            fill="#FBF9F5"
            stroke="#191816"
            strokeWidth="1.5"
          />
          <rect x="64" y="76" width="252" height="10" rx="2" fill="#292724" />
          <rect
            x="108"
            y="48"
            width="164"
            height="28"
            fill="#F9F2E4"
            stroke="#191816"
            strokeWidth="1.4"
          />
          <rect x="98" y="42" width="184" height="8" rx="2" fill="#234E3F" />
          <rect
            x="92"
            y="102"
            width="86"
            height="52"
            fill="#D2E3DB"
            stroke="#191816"
            strokeWidth="1.2"
          />
          <rect x="194" y="102" width="38" height="52" fill="#8A6220" opacity="0.82" />
          <rect
            x="244"
            y="102"
            width="44"
            height="34"
            fill="#D2E3DB"
            stroke="#191816"
            strokeWidth="1.2"
          />
          <rect x="94" y="160" width="140" height="10" rx="4" fill="#9BC2B2" />
        </>
      )}

      {style === "loft" && (
        <>
          <rect
            x="114"
            y="30"
            width="152"
            height="124"
            fill="#FFFFFF"
            stroke="#191816"
            strokeWidth="1.5"
          />
          <rect x="108" y="26" width="164" height="8" rx="2" fill="#234E3F" />
          <rect
            x="130"
            y="46"
            width="120"
            height="52"
            fill="#D2E3DB"
            stroke="#191816"
            strokeWidth="1.2"
          />
          <rect x="188" y="46" width="3" height="52" fill="#191816" opacity="0.4" />
          <rect x="130" y="106" width="70" height="48" fill="#8A6220" opacity="0.78" />
          <rect
            x="208"
            y="106"
            width="42"
            height="48"
            fill="#D2E3DB"
            stroke="#191816"
            strokeWidth="1.2"
          />
        </>
      )}

      <rect x="28" y="154" width="324" height="2" fill="#191816" opacity="0.35" />
    </svg>
  );
}

interface BlueprintFloorplanSvgProps {
  readonly property: PropertyItem;
}

export function BlueprintFloorplanSvg({ property }: BlueprintFloorplanSvgProps) {
  return (
    <svg
      viewBox="0 0 380 220"
      role="img"
      aria-label={`Denah lantai dasar ${property.title}, luas tanah ${property.landAreaSqm} meter persegi`}
      className="h-full w-full rounded-xl"
    >
      <rect width="380" height="220" fill="#FAF8F4" />
      <rect
        x="24"
        y="20"
        width="332"
        height="180"
        fill="#FFFFFF"
        stroke="#234E3F"
        strokeWidth="2.4"
      />
      <rect
        x="24"
        y="20"
        width="136"
        height="96"
        fill="#EBF3EF"
        stroke="#234E3F"
        strokeWidth="1.4"
      />
      <rect
        x="160"
        y="20"
        width="102"
        height="96"
        fill="#FAF8F4"
        stroke="#234E3F"
        strokeWidth="1.4"
      />
      <rect
        x="262"
        y="20"
        width="94"
        height="180"
        fill="#F7F5F1"
        stroke="#234E3F"
        strokeWidth="1.4"
      />
      <rect
        x="24"
        y="116"
        width="110"
        height="84"
        fill="#FFFFFF"
        stroke="#234E3F"
        strokeWidth="1.4"
      />
      <rect
        x="134"
        y="116"
        width="128"
        height="84"
        fill="#F9F2E4"
        stroke="#234E3F"
        strokeWidth="1.4"
      />
      <circle cx="204" cy="64" r="14" fill="#234E3F" opacity="0.22" />
      <circle cx="228" cy="58" r="8" fill="#234E3F" opacity="0.18" />

      <text x="40" y="64" fontSize="11" fontWeight="600" fill="#234E3F">
        Ruang Keluarga
      </text>
      <text x="40" y="80" fontSize="10" fill="#57534E">
        Plafon 3,6 m
      </text>
      <text x="172" y="96" fontSize="10.5" fontWeight="600" fill="#234E3F">
        Taman Dalam
      </text>
      <text x="276" y="108" fontSize="11" fontWeight="600" fill="#191816">
        Carport ({property.carport})
      </text>
      <text x="38" y="160" fontSize="11" fontWeight="600" fill="#191816">
        Dapur &amp; Makan
      </text>
      <text x="150" y="156" fontSize="11" fontWeight="600" fill="#8A6220">
        Kamar Utama
      </text>
      <text x="150" y="172" fontSize="10" fill="#57534E">
        {property.bedrooms} KT · {property.bathrooms} KM
      </text>
    </svg>
  );
}
