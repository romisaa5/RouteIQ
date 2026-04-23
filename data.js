// js/data.js — Graph nodes, edges, positions, and labels

const GRAPH = {
  Warehouse: { Alpha: 3, Beta: 4 },
  Alpha:     { Warehouse: 3, Charlie: 2, Delta: 5 },
  Beta:      { Warehouse: 4, Delta: 3, Echo: 6 },
  Charlie:   { Alpha: 2, Foxtrot: 4 },
  Delta:     { Alpha: 5, Beta: 3, Foxtrot: 2, Golf: 3 },
  Echo:      { Beta: 6, Golf: 5 },
  Foxtrot:   { Charlie: 4, Delta: 2, HQ: 1 },
  Golf:      { Delta: 3, Echo: 5, HQ: 2 },
  HQ:        { Foxtrot: 1, Golf: 2 },
};

const NODE_POS = {
  Warehouse: [90,  260],
  Alpha:     [230, 140],
  Beta:      [230, 380],
  Charlie:   [360, 70 ],
  Delta:     [360, 260],
  Echo:      [360, 450],
  Foxtrot:   [490, 140],
  Golf:      [490, 380],
  HQ:        [615, 260],
};

// Short letter shown inside each node circle
const LABEL = {
  Warehouse: 'W',
  Alpha:     'A',
  Beta:      'B',
  Charlie:   'C',
  Delta:     'D',
  Echo:      'E',
  Foxtrot:   'F',
  Golf:      'G',
  HQ:        'HQ',
};
