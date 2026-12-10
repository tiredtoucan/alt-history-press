import { ImageResponse } from 'next/og';

export const alt =
  'The Alternate Press — Pick Any Date. Rewrite History. Read the Branching Front Page.';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#F5EFE1',
          color: '#151311',
          padding: '28px 34px',
          fontFamily: 'Georgia, "Times New Roman", serif',
        }}
      >
        {/* Outer archival ink border + inner crimson frame */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            border: '3px solid #151311',
            padding: '6px',
          }}
        >
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              border: '1.5px solid #9B1C1C',
              padding: '20px 30px 18px 30px',
              justifyContent: 'space-between',
            }}
          >
            {/* Top Ear Bar */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 13,
                letterSpacing: '0.16em',
                color: '#5C4F40',
                fontFamily: 'monospace',
              }}
            >
              <span>VOL. CXVIII · NO. 40,721</span>
              <span style={{ color: '#9B1C1C', fontWeight: 700 }}>
                SPECIAL MULTIVERSE EDITION
              </span>
              <span>PRICE TEN CENTS</span>
            </div>

            {/* Masthead Block */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                marginTop: 8,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: 3,
                  backgroundColor: '#9B1C1C',
                  marginBottom: 3,
                }}
              />
              <div
                style={{
                  width: '100%',
                  height: 1,
                  backgroundColor: '#151311',
                  marginBottom: 14,
                }}
              />

              <div
                style={{
                  fontSize: 66,
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  lineHeight: 1,
                  color: '#151311',
                }}
              >
                THE ALTERNATE PRESS
              </div>

              <div
                style={{
                  fontSize: 20,
                  fontStyle: 'italic',
                  color: '#473D31',
                  marginTop: 10,
                  letterSpacing: '0.01em',
                }}
              >
                Pick Any Date. Rewrite History. Read the Branching Front Page.
              </div>

              <div
                style={{
                  width: '100%',
                  height: 1,
                  backgroundColor: '#151311',
                  marginTop: 14,
                  marginBottom: 3,
                }}
              />
              <div
                style={{
                  width: '100%',
                  height: 3,
                  backgroundColor: '#9B1C1C',
                }}
              />
            </div>

            {/* Main Broadsheet Columns */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                flex: 1,
                marginTop: 18,
                gap: 28,
                alignItems: 'stretch',
              }}
            >
              {/* Left Lead Story Column */}
              <div
                style={{
                  flex: 7,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  paddingRight: 20,
                  borderRight: '1.5px solid #C8BBA4',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: '#9B1C1C',
                        color: '#F5EFE1',
                        fontSize: 13,
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        padding: '4px 10px',
                        fontFamily: 'monospace',
                      }}
                    >
                      EXTRA DISPATCH
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        letterSpacing: '0.12em',
                        color: '#5C4F40',
                        fontFamily: 'monospace',
                      }}
                    >
                      JULY 21, 1969 · SEA OF TRANQUILITY
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 44,
                      fontWeight: 900,
                      lineHeight: 1.08,
                      color: '#151311',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    TWO FLAGS, ONE TEA KETTLE · JULY 21, 1969
                  </div>

                  <div
                    style={{
                      fontSize: 20,
                      lineHeight: 1.4,
                      color: '#3A3127',
                      marginTop: 12,
                    }}
                  >
                    Apollo 11 and Soviet lunar crews share hot samovar tea on the Mare
                    Tranquillitatis — click any front-page headline to print the decade
                    that follows.
                  </div>
                </div>

                {/* Branching Teaser Pills */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    gap: 12,
                    marginTop: 14,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      border: '1.5px solid #9B1C1C',
                      backgroundColor: '#EFE6D2',
                      padding: '6px 12px',
                      fontSize: 14,
                      fontFamily: 'monospace',
                      color: '#9B1C1C',
                      fontWeight: 700,
                    }}
                  >
                    → 1976 · SELENOPOLIS CHARTER
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      border: '1.5px solid #151311',
                      backgroundColor: '#EFE6D2',
                      padding: '6px 12px',
                      fontSize: 14,
                      fontFamily: 'monospace',
                      color: '#151311',
                      fontWeight: 700,
                    }}
                  >
                    → 1989 · ORBITAL COMMONS
                  </div>
                </div>
              </div>

              {/* Right Archival Engraving Sidebar */}
              <div
                style={{
                  flex: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1.5px solid #151311',
                    backgroundColor: '#ECE2CC',
                    padding: 10,
                  }}
                >
                  <svg
                    width="310"
                    height="156"
                    viewBox="0 0 310 156"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect width="310" height="156" fill="#181512" />
                    {/* Stars */}
                    <circle cx="34" cy="24" r="1.5" fill="#F5EFE1" />
                    <circle cx="88" cy="18" r="1.2" fill="#F5EFE1" />
                    <circle cx="148" cy="28" r="1.6" fill="#F5EFE1" />
                    <circle cx="268" cy="22" r="1.5" fill="#F5EFE1" />
                    <circle cx="286" cy="48" r="1.1" fill="#F5EFE1" />
                    <circle cx="52" cy="54" r="1.1" fill="#F5EFE1" />
                    {/* Crescent Earth */}
                    <circle cx="230" cy="44" r="22" fill="#F5EFE1" />
                    <circle cx="238" cy="40" r="19" fill="#181512" />
                    {/* Orbital ring */}
                    <ellipse
                      cx="155"
                      cy="98"
                      rx="128"
                      ry="28"
                      fill="none"
                      stroke="#9B1C1C"
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                    />
                    {/* Lunar Horizon */}
                    <path
                      d="M0 116 Q75 94 155 108 T310 114 L310 156 L0 156 Z"
                      fill="#E8DEC8"
                    />
                    <path
                      d="M0 124 Q85 106 165 118 T310 122"
                      fill="none"
                      stroke="#181512"
                      strokeWidth="1.5"
                    />
                    {/* Twin Flagpoles */}
                    <line
                      x1="122"
                      y1="106"
                      x2="122"
                      y2="72"
                      stroke="#F5EFE1"
                      strokeWidth="2"
                    />
                    <rect x="122" y="72" width="22" height="13" fill="#9B1C1C" />
                    <line
                      x1="184"
                      y1="108"
                      x2="184"
                      y2="74"
                      stroke="#F5EFE1"
                      strokeWidth="2"
                    />
                    <rect x="184" y="74" width="22" height="13" fill="#F5EFE1" />
                    {/* Central Samovar Silhouette */}
                    <rect x="148" y="92" width="14" height="16" fill="#181512" />
                    <circle cx="155" cy="91" r="5" fill="#9B1C1C" />
                    <path
                      d="M153 84 Q151 77 156 72 Q159 68 155 63"
                      fill="none"
                      stroke="#F5EFE1"
                      strokeWidth="1.5"
                    />
                  </svg>
                  <div
                    style={{
                      fontSize: 12,
                      fontStyle: 'italic',
                      color: '#473D31',
                      marginTop: 8,
                      textAlign: 'center',
                    }}
                  >
                    Fig. 1 — Archival Woodcut Plate · Tranquility Base
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid #151311',
                    paddingTop: 8,
                    fontSize: 12,
                    fontFamily: 'monospace',
                    color: '#5C4F40',
                    letterSpacing: '0.08em',
                  }}
                >
                  <span>3 ERAS · BRANCHING TREE</span>
                  <span style={{ color: '#9B1C1C', fontWeight: 700 }}>LIVE WIRE</span>
                </div>
              </div>
            </div>

            {/* Bottom Attribution Bar */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '2px solid #151311',
                paddingTop: 10,
                marginTop: 14,
                fontSize: 13,
                fontFamily: 'monospace',
                letterSpacing: '0.1em',
                color: '#473D31',
              }}
            >
              <span>POSTGRES MULTIVERSE CACHE · REALTIME WIRE</span>
              <span>SUPABASE BUILDER DAY</span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
