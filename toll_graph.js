(function (root) {
    'use strict';

    const RATE_KEYS = ['gol1', 'gol2', 'gol3', 'gol4', 'gol5'];
    const DISPLAY_KEY_MAP = {
        gol1: 'Gol I',
        gol2: 'Gol II',
        gol3: 'Gol III',
        gol4: 'Gol IV',
        gol5: 'Gol V'
    };

    function makeZeroRates() {
        return { gol1: 0, gol2: 0, gol3: 0, gol4: 0, gol5: 0 };
    }

    function toDisplayRates(rates) {
        return {
            'Gol I': rates.gol1,
            'Gol II': rates.gol2,
            'Gol III': rates.gol3,
            'Gol IV': rates.gol4,
            'Gol V': rates.gol5
        };
    }

    function validateRates(rates, context, allowZero) {
        if (!rates || typeof rates !== 'object') {
            throw new Error(`Missing rates object for ${context}`);
        }
        let prev = -1;
        for (const key of RATE_KEYS) {
            const val = rates[key];
            if (typeof val !== 'number' || !Number.isFinite(val)) {
                throw new Error(`Invalid rate "${key}" for ${context}: ${val}`);
            }
            if (allowZero ? val < 0 : val <= 0) {
                throw new Error(`Rate "${key}" must be ${allowZero ? '>= 0' : '> 0'} for ${context}, got ${val}`);
            }
            if (Math.round(val * 2) !== val * 2 || val % 250 !== 0) {
                throw new Error(`Rate "${key}" for ${context} must be a multiple of 250, got ${val}`);
            }
            if (val < prev) {
                throw new Error(`Non-monotonic rates for ${context}: ${key}=${val} < previous=${prev}`);
            }
            prev = val;
        }
    }

    function normalizePairKey(a, b) {
        return a < b ? `${a}||${b}` : `${b}||${a}`;
    }

    function haversineKm(a, b) {
        const toRad = (deg) => (deg * Math.PI) / 180;
        const R = 6371;
        const dLat = toRad(b.lat - a.lat);
        const dLng = toRad(b.lng - a.lng);
        const sLat = Math.sin(dLat / 2);
        const sLng = Math.sin(dLng / 2);
        const h = sLat * sLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sLng * sLng;
        return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
    }

    function formatDurationRange(totalKm) {
        if (!Number.isFinite(totalKm) || totalKm <= 0) return '15–25 mnt';
        const minMinutes = Math.max(10, Math.round((totalKm / 85) * 60 / 5) * 5);
        const maxMinutes = Math.max(minMinutes + 10, Math.round((totalKm / 65) * 60 / 5) * 5);
        const fmt = (mins) => {
            const h = Math.floor(mins / 60);
            const m = mins % 60;
            if (h === 0) return `${m} mnt`;
            if (m === 0) return `${h} jam`;
            return `${h}j ${m}m`;
        };
        return `${fmt(minMinutes)} – ${fmt(maxMinutes)}`;
    }

    class PriorityQueue {
        constructor() {
            this.items = [];
        }

        enqueue(element, priority) {
            const qElement = { element, priority };
            let low = 0;
            let high = this.items.length;
            while (low < high) {
                const mid = (low + high) >> 1;
                if (this.items[mid].priority <= priority) {
                    low = mid + 1;
                } else {
                    high = mid;
                }
            }
            this.items.splice(low, 0, qElement);
        }

        dequeue() {
            return this.items.shift();
        }

        isEmpty() {
            return this.items.length === 0;
        }
    }

    class TollGraph {
        constructor() {
            this.adj = new Map();
            this.gateMeta = new Map();
            this.junctionPairs = new Set();
            this.openSelfRates = new Map();
            this.metadata = {};
            this.seasonalBanner = null;
            this.gateAliases = {};
            this.corridorKm = new Map();
            this.p2pKm = new Map();
            this.gateCoords = {};
        }

        registerGate(name, { region = '', segment = '', hidden = false } = {}) {
            if (!name || typeof name !== 'string' || name.trim() === '') {
                throw new Error(`Invalid gate name: "${name}"`);
            }
            if (!this.adj.has(name)) {
                this.adj.set(name, []);
            }
            if (!this.gateMeta.has(name)) {
                this.gateMeta.set(name, {
                    name,
                    region,
                    segments: new Set(segment ? [segment] : []),
                    hidden: Boolean(hidden)
                });
            } else {
                const meta = this.gateMeta.get(name);
                if (segment) meta.segments.add(segment);
                if (!meta.region && region) meta.region = region;
                if (!hidden) meta.hidden = false;
            }
        }

        addUndirectedEdge(from, to, rates, { segment = '', region = '', kind = 'p2p' } = {}) {
            this.adj.get(from).push({ node: to, rates, segment, region, kind });
            this.adj.get(to).push({ node: from, rates, segment, region, kind });
        }

        static fromNetwork(network) {
            if (!network || typeof network !== 'object') {
                throw new Error('Network dataset must be an object');
            }

            const graph = new TollGraph();
            graph.metadata = network.metadata ? { ...network.metadata } : {};
            graph.seasonalBanner = network.seasonalBanner ? { ...network.seasonalBanner } : null;
            graph.gateAliases = (network.gateAliases && typeof network.gateAliases === 'object')
                ? { ...network.gateAliases }
                : {};
            graph.gateCoords = (network.gateCoords && typeof network.gateCoords === 'object')
                ? { ...network.gateCoords }
                : {};

            const openSegments = Array.isArray(network.openSegments) ? network.openSegments : [];
            const closedCorridors = Array.isArray(network.closedCorridors) ? network.closedCorridors : [];
            const p2pSegments = Array.isArray(network.pointToPointSegments) ? network.pointToPointSegments : [];
            const junctions = Array.isArray(network.junctions) ? network.junctions : [];

            for (const seg of openSegments) {
                if (!seg.id || !seg.name || !seg.region || !Array.isArray(seg.gates) || seg.gates.length < 1) {
                    throw new Error(`Invalid openSegment definition: ${JSON.stringify(seg)}`);
                }
                validateRates(seg.rates, seg.name, false);
                for (const key of RATE_KEYS) {
                    if (seg.rates[key] % 500 !== 0) {
                        throw new Error(`Open segment "${seg.name}" rate ${key}=${seg.rates[key]} must be a multiple of 500`);
                    }
                }

                const hubId = `__hub__${seg.id}`;
                graph.registerGate(hubId, { region: seg.region, segment: seg.name, hidden: true });

                const halfRates = {};
                for (const key of RATE_KEYS) {
                    halfRates[key] = seg.rates[key] / 2;
                }
                validateRates(halfRates, `${seg.name} (half)`, false);

                const allowSelf = Boolean(seg.allowSelfLoop) || seg.gates.length === 1;
                for (const gate of seg.gates) {
                    graph.registerGate(gate, { region: seg.region, segment: seg.name, hidden: false });
                    graph.addUndirectedEdge(gate, hubId, halfRates, {
                        segment: seg.name,
                        region: seg.region,
                        kind: 'open_hub'
                    });
                    if (allowSelf) {
                        graph.openSelfRates.set(gate, {
                            rates: { ...seg.rates },
                            segment: seg.name,
                            region: seg.region
                        });
                    }
                }
            }

            for (const cor of closedCorridors) {
                if (!cor.id || !cor.name || !cor.region || !Array.isArray(cor.cumulativeStops) || cor.cumulativeStops.length < 2) {
                    throw new Error(`Invalid closedCorridor definition: ${JSON.stringify(cor)}`);
                }
                const stops = cor.cumulativeStops;
                validateRates(stops[0].rates, `${cor.name} start (${stops[0].gate})`, true);
                for (const key of RATE_KEYS) {
                    if (stops[0].rates[key] !== 0) {
                        throw new Error(`Closed corridor "${cor.name}" first stop "${stops[0].gate}" must have 0 rates`);
                    }
                }

                const stopKm = new Map();
                for (const stop of stops) {
                    graph.registerGate(stop.gate, { region: cor.region, segment: cor.name, hidden: false });
                    if (typeof stop.km === 'number' && Number.isFinite(stop.km)) {
                        stopKm.set(stop.gate, stop.km);
                    }
                }
                if (stopKm.size > 0) {
                    graph.corridorKm.set(cor.name, stopKm);
                }

                for (let i = 0; i < stops.length - 1; i++) {
                    const curr = stops[i];
                    const next = stops[i + 1];
                    const hopRates = {};
                    for (const key of RATE_KEYS) {
                        hopRates[key] = next.rates[key] - curr.rates[key];
                    }
                    validateRates(hopRates, `${cor.name} hop ${curr.gate}->${next.gate}`, false);
                    graph.addUndirectedEdge(curr.gate, next.gate, hopRates, {
                        segment: cor.name,
                        region: cor.region,
                        kind: 'corridor'
                    });
                }
            }

            for (const seg of p2pSegments) {
                if (!seg.id || !seg.name || !seg.region || !seg.from || !seg.to || seg.from === seg.to) {
                    throw new Error(`Invalid pointToPointSegment definition: ${JSON.stringify(seg)}`);
                }
                validateRates(seg.rates, seg.name, false);
                graph.registerGate(seg.from, { region: seg.region, segment: seg.name, hidden: false });
                graph.registerGate(seg.to, { region: seg.region, segment: seg.name, hidden: false });
                if (typeof seg.km === 'number' && seg.km > 0) {
                    graph.p2pKm.set(seg.name, seg.km);
                }
                graph.addUndirectedEdge(seg.from, seg.to, { ...seg.rates }, {
                    segment: seg.name,
                    region: seg.region,
                    kind: 'p2p'
                });
            }

            const zeroRates = makeZeroRates();
            for (const pair of junctions) {
                if (!Array.isArray(pair) || pair.length !== 2) {
                    throw new Error(`Invalid junction entry: ${JSON.stringify(pair)}`);
                }
                const [a, b] = pair;
                if (!graph.gateMeta.has(a) || !graph.gateMeta.has(b)) {
                    throw new Error(`Dangling junction ["${a}", "${b}"]: gate not registered`);
                }
                if (graph.gateMeta.get(a).hidden || graph.gateMeta.get(b).hidden) {
                    throw new Error(`Junction cannot reference hidden node: ["${a}", "${b}"]`);
                }
                if (a === b) {
                    throw new Error(`Self-junction is invalid: "${a}"`);
                }
                graph.junctionPairs.add(normalizePairKey(a, b));
                graph.addUndirectedEdge(a, b, zeroRates, {
                    segment: 'Simpang Susun / Integrasi',
                    region: '',
                    kind: 'junction'
                });
            }

            return graph;
        }

        getPublicGates() {
            const list = [];
            for (const meta of this.gateMeta.values()) {
                if (!meta.hidden) {
                    list.push({
                        name: meta.name,
                        region: meta.region,
                        segments: Array.from(meta.segments),
                        alias: this.gateAliases[meta.name] || ''
                    });
                }
            }
            list.sort((a, b) => a.name.localeCompare(b.name, 'id'));
            return list;
        }

        resolveSegmentKm(entry) {
            if (!entry) return 0;
            if (this.corridorKm.has(entry.segment) && entry.from && entry.to) {
                const stops = this.corridorKm.get(entry.segment);
                if (stops.has(entry.from) && stops.has(entry.to)) {
                    const diff = Math.abs(stops.get(entry.to) - stops.get(entry.from));
                    if (diff > 0) return Math.round(diff * 10) / 10;
                }
            }
            if (this.p2pKm.has(entry.segment)) {
                return Math.round(this.p2pKm.get(entry.segment) * 10) / 10;
            }
            if (entry.from && entry.to && entry.from !== entry.to && this.gateCoords[entry.from] && this.gateCoords[entry.to]) {
                return Math.max(1.0, Math.round(haversineKm(this.gateCoords[entry.from], this.gateCoords[entry.to]) * 1.15 * 10) / 10);
            }
            return 0;
        }

        getShortestPath(start, end) {
            const startMeta = this.gateMeta.get(start);
            const endMeta = this.gateMeta.get(end);
            if (!startMeta || !endMeta || startMeta.hidden || endMeta.hidden) {
                return null;
            }

            if (start === end) {
                const self = this.openSelfRates.get(start);
                if (self) {
                    const display = toDisplayRates(self.rates);
                    return {
                        path: [start, start],
                        totalRates: display,
                        totalKm: 0,
                        durationText: formatDurationRange(0),
                        breakdown: [{
                            segment: self.segment,
                            region: self.region,
                            from: start,
                            to: start,
                            km: 0,
                            rates: { ...display }
                        }]
                    };
                }
                return { error: 'SAME_GATE' };
            }

            const costs = new Map();
            const prev = new Map();
            const pq = new PriorityQueue();

            for (const node of this.adj.keys()) {
                costs.set(node, Infinity);
            }
            costs.set(start, 0);
            pq.enqueue(start, 0);

            while (!pq.isEmpty()) {
                const { element: current, priority } = pq.dequeue();
                if (priority > costs.get(current)) continue;
                if (current === end) break;

                const neighbors = this.adj.get(current) || [];
                for (const neighbor of neighbors) {
                    const newCost = costs.get(current) + neighbor.rates.gol1;
                    if (newCost < costs.get(neighbor.node)) {
                        costs.set(neighbor.node, newCost);
                        prev.set(neighbor.node, { from: current, edge: neighbor });
                        pq.enqueue(neighbor.node, newCost);
                    }
                }
            }

            if (costs.get(end) === Infinity) {
                return null;
            }

            const steps = [];
            let curr = end;
            while (curr !== start) {
                const step = prev.get(curr);
                steps.unshift({
                    from: step.from,
                    to: curr,
                    rates: step.edge.rates,
                    segment: step.edge.segment,
                    region: step.edge.region,
                    kind: step.edge.kind
                });
                curr = step.from;
            }

            const path = [start];
            for (const step of steps) {
                const meta = this.gateMeta.get(step.to);
                if (meta && !meta.hidden) {
                    path.push(step.to);
                }
            }

            const totalInternal = makeZeroRates();
            const breakdown = [];
            let activeEntry = null;

            for (const step of steps) {
                for (const key of RATE_KEYS) {
                    totalInternal[key] += step.rates[key];
                }

                if (step.kind === 'junction') {
                    if (activeEntry) {
                        breakdown.push({
                            segment: activeEntry.segment,
                            region: activeEntry.region,
                            from: activeEntry.from,
                            to: activeEntry.to,
                            rates: toDisplayRates(activeEntry.rates)
                        });
                        activeEntry = null;
                    }
                    continue;
                }

                const fromHidden = this.gateMeta.get(step.from).hidden;
                const toHidden = this.gateMeta.get(step.to).hidden;

                if (activeEntry && activeEntry.segment === step.segment) {
                    for (const key of RATE_KEYS) {
                        activeEntry.rates[key] += step.rates[key];
                    }
                    if (!toHidden) {
                        activeEntry.to = step.to;
                    }
                } else {
                    if (activeEntry) {
                        breakdown.push({
                            segment: activeEntry.segment,
                            region: activeEntry.region,
                            from: activeEntry.from,
                            to: activeEntry.to,
                            rates: toDisplayRates(activeEntry.rates)
                        });
                    }
                    activeEntry = {
                        segment: step.segment,
                        region: step.region,
                        from: fromHidden ? '' : step.from,
                        to: toHidden ? '' : step.to,
                        rates: { ...step.rates }
                    };
                }
            }

            if (activeEntry) {
                breakdown.push({
                    segment: activeEntry.segment,
                    region: activeEntry.region,
                    from: activeEntry.from,
                    to: activeEntry.to,
                    rates: toDisplayRates(activeEntry.rates)
                });
            }

            let totalKm = 0;
            for (const entry of breakdown) {
                const segKm = this.resolveSegmentKm(entry);
                entry.km = segKm;
                totalKm += segKm;
            }
            totalKm = Math.round(totalKm * 10) / 10;
            if (totalKm <= 0 && start !== end && this.gateCoords[start] && this.gateCoords[end]) {
                totalKm = Math.max(5.0, Math.round(haversineKm(this.gateCoords[start], this.gateCoords[end]) * 1.18 * 10) / 10);
            }

            return {
                path,
                totalRates: toDisplayRates(totalInternal),
                totalKm,
                durationText: formatDurationRange(totalKm),
                breakdown
            };
        }

        getReachableGates(startGate) {
            const reachable = new Set();
            const startMeta = this.gateMeta.get(startGate);
            if (!startMeta || startMeta.hidden) return reachable;

            const visited = new Set([startGate]);
            const queue = [startGate];

            while (queue.length > 0) {
                const node = queue.shift();
                const meta = this.gateMeta.get(node);
                if (meta && !meta.hidden) {
                    reachable.add(node);
                }
                for (const nb of (this.adj.get(node) || [])) {
                    if (!visited.has(nb.node)) {
                        visited.add(nb.node);
                        queue.push(nb.node);
                    }
                }
            }
            return reachable;
        }

        getClusters() {
            const visited = new Set();
            const clusters = [];
            for (const meta of this.gateMeta.values()) {
                if (meta.hidden || visited.has(meta.name)) continue;
                const cluster = [];
                const queue = [meta.name];
                visited.add(meta.name);
                while (queue.length > 0) {
                    const node = queue.shift();
                    const nodeMeta = this.gateMeta.get(node);
                    if (nodeMeta && !nodeMeta.hidden) {
                        cluster.push(node);
                    }
                    for (const nb of (this.adj.get(node) || [])) {
                        if (!visited.has(nb.node)) {
                            visited.add(nb.node);
                            queue.push(nb.node);
                        }
                    }
                }
                clusters.push(cluster);
            }
            return clusters;
        }
    }

    TollGraph.formatDurationRange = formatDurationRange;

    const exported = {
        TollGraph,
        PriorityQueue,
        RATE_KEYS,
        DISPLAY_KEY_MAP,
        validateRates,
        formatDurationRange
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = exported;
    }
    if (root) {
        root.TollGraph = TollGraph;
    }
})(typeof window !== 'undefined' ? window : globalThis);
