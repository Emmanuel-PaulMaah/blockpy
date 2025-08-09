export const RUNTIME_PY = `
# runtime.py — minimal robot world for Pyodide
from typing import List, Dict, Any

WORLD: Dict[str, Any] = {}
ROBOT: Dict[str, Any] = {}
LOG: List[Dict[str, Any]] = []
DELIVERED: set = set()

DIRS = ['N','E','S','W']

def setup_level(level: Dict[str, Any]):
    global WORLD, ROBOT, LOG, DELIVERED
    WORLD = level['world']
    start = WORLD['start']
    ROBOT = {'row': start['row'], 'col': start['col'], 'dir': start['dir']}
    LOG = []
    DELIVERED = set()

def _move_delta():
    d = ROBOT['dir']
    return {'N':(-1,0), 'S':(1,0), 'E':(0,1), 'W':(0,-1)}[d]

def drive_forward():
    dr, dc = _move_delta()
    ROBOT['row'] += dr
    ROBOT['col'] += dc
    LOG.append({'type':'move'})

def turn_right():
    i = DIRS.index(ROBOT['dir'])
    ROBOT['dir'] = DIRS[(i+1)%4]
    LOG.append({'type':'turn', 'direction':'right'})

def turn_left():
    i = DIRS.index(ROBOT['dir'])
    ROBOT['dir'] = DIRS[(i+3)%4]
    LOG.append({'type':'turn', 'direction':'left'})

def deliver_package():
    pos = (ROBOT['row'], ROBOT['col'])
    targets = {(d['row'], d['col']) for d in WORLD['deliveries']}
    if pos in targets and pos not in DELIVERED:
        DELIVERED.add(pos)
    LOG.append({'type':'deliver'})

def get_state() -> Dict[str, Any]:
    return {
        'row': ROBOT['row'],
        'col': ROBOT['col'],
        'dir': ROBOT['dir'],
        'delivered': len(DELIVERED),
        'total': len(WORLD['deliveries'])
    }

def get_log() -> List[Dict[str, Any]]:
    return LOG
`;
