export interface InspirationSpark {
  id: string;
  label: string;
  date: string;
  event: string;
  eraTag: string;
}

export const INSPIRATION_SPARKS: InspirationSpark[] = [
  {
    id: 'caesar-reads-warning',
    label: 'Caesar Heeds the Ides',
    date: 'March 15, 44 BC',
    event:
      'Julius Caesar reads Artemidorus’s warning scroll on the Senate steps, arrests the conspirators alive, and announces a grand constitutional pact with the Parthian Empire.',
    eraTag: 'Ancient',
  },
  {
    id: 'zheng-he-reaches-lisbon',
    label: 'Ming Fleet Reaches Lisbon',
    date: 'October 12, 1492',
    event:
      'A revived Ming treasure fleet rounds the Cape of Good Hope and drops anchor in Lisbon harbor weeks before Columbus reaches the Caribbean, rewriting global maritime trade.',
    eraTag: 'Renaissance',
  },
  {
    id: 'babbage-crystal-palace',
    label: 'Babbage’s Engine Boots',
    date: 'May 1, 1851',
    event:
      'Charles Babbage and Ada Lovelace unveil a fully working steam-driven Analytical Engine at London’s Great Exhibition, launching a Victorian mechanical computing revolution.',
    eraTag: 'Victorian',
  },
  {
    id: 'tesla-wardenclyffe-grid',
    label: 'Tesla’s Wireless Atlantic Grid',
    date: 'July 4, 1903',
    event:
      'Nikola Tesla’s Wardenclyffe Tower transmits wireless electricity across the Atlantic to Cornwall, upending coal syndicates and copper cable empires overnight.',
    eraTag: 'Victorian',
  },
  {
    id: 'turing-european-network',
    label: 'Turing’s Public Network',
    date: 'May 8, 1945',
    event:
      'Instead of dismantling Colossus, Britain declassifies Bletchley Park and appoints Alan Turing to construct an open pan-European telegraph computing network.',
    eraTag: '20th Century',
  },
  {
    id: 'prague-spring-endures',
    label: 'Prague Spring Endures',
    date: 'August 21, 1968',
    event:
      'Moscow ratifies Alexander Dubček’s democratic reforms instead of sending tanks into Prague, triggering a wave of open multiparty federations across Eastern Europe.',
    eraTag: '20th Century',
  },
  {
    id: 'martian-life-1996',
    label: 'Life Confirmed on Mars',
    date: 'August 7, 1996',
    event:
      'Independent laboratories worldwide confirm viable dormant microbes inside Martian meteorite ALH 84001, uniting rival nations behind a crash crewed expedition to Mars.',
    eraTag: '20th Century',
  },
  {
    id: 'cern-room-temp-superconductor',
    label: 'Room-Temp Superconductor',
    date: 'July 4, 2012',
    event:
      'Alongside the Higgs boson announcement, CERN and Kyoto physicists demonstrate an inexpensive room-temperature superconductor, triggering a global fusion and maglev boom.',
    eraTag: 'Modern',
  },
];
