import { clean } from './format';

type Result = { ok: true; value: number } | { ok: false; reason: string };

export const midpointValueChange = (value1: number, value2: number) => {
	return (value2 - value1) / ((value1 + value2) / 2);
};

export const percentageValueChange = (value1: number, value2: number) => {
	return (value2 - value1) / value1;
};

export const elasticity = (
	p1: number,
	p2: number,
	q1: number,
	q2: number,
	type: string,
	method: string
): Result => {
	// check if values are valid first
	// input handles number format

	let xLabel = '';
	switch (type) {
		case 'demand':
		case 'supply':
		case 'cross-price':
			xLabel = 'price';
			break;
		case 'income':
			xLabel = 'income';
			break;
	}

	if (method === 'midpoint') {
		if (q1 === 0 && q2 === 0) {
			return { ok: false, reason: 'initial and final quantities are zero' };
		}
		if (p1 === 0 && p2 === 0) {
			return { ok: false, reason: `initial and final ${xLabel}s are zero` };
		}
	} else {
		if (q1 === 0) {
			return { ok: false, reason: 'initial quantity is zero' };
		}
		if (p1 === 0) {
			return { ok: false, reason: `initial ${xLabel} is zero` };
		}
	}

	if (
		[p1, p2, q1, q2].some((value) => {
			return !Number.isFinite(value);
		})
	) {
		return { ok: false, reason: 'inputs must be finite' };
	}

	if (p1 === p2) {
		if ((type === 'demand' || type === 'supply') && q1 !== q2) {
			return { ok: true, value: Infinity };
		} else {
			return { ok: false, reason: `${xLabel} did not change` };
		}
	}

	const valueChange = method === 'midpoint' ? midpointValueChange : percentageValueChange;
	const dq = valueChange(q1, q2);
	const dp = valueChange(p1, p2);
	return { ok: true, value: dq / dp || 0 };
};

export const elasticityPercent = (dp: number, dq: number, currentType: string): Result => {
	if (
		[dp, dq].some((value) => {
			return !Number.isFinite(value);
		})
	) {
		return { ok: false, reason: 'inputs must be finite' };
	}

	if (dp === 0) {
		if ((currentType === 'demand' || currentType === 'supply') && dq !== 0) {
			return { ok: true, value: Infinity };
		} else {
			return { ok: false, reason: 'division by zero' };
		}
	} else {
		return { ok: true, value: dq / dp || 0 };
	}
};

export const elasticityPoint = (p1: number, q1: number, slope: string): Result => {
	if (q1 === 0) {
		return { ok: false, reason: 'quantity is zero' };
	} else {
		return { ok: true, value: (Number(slope) * p1) / q1 };
	}
};

export const classifyElasticity = (type: string, value: number) => {
	const rounded = clean(value, 10);
	switch (type) {
		case 'demand':
		case 'supply': {
			const size = Math.abs(rounded);
			switch (size) {
				case 0:
					return 'perfectly inelastic';
				case 1:
					return 'unitary elastic';
				case Infinity:
					return 'perfectly elastic';
			}
			return size < 1 ? 'inelastic' : 'elastic';
		}

		case 'income':
			if (rounded < 0) {
				return 'inferior good';
			} else if (rounded === 0) {
				return 'demand does not respond to income';
			} else if (rounded > 0 && rounded < 1) {
				return 'normal good (necessity); income-inelastic';
			} else if (rounded === 1) {
				return 'normal good (unitary income elastic)';
			} else {
				return 'normal good (luxury); income-elastic';
			}

		case 'cross-price':
			if (rounded < 0) {
				return 'goods are more likely complements';
			} else if (rounded > 0) {
				return 'goods are more likely substitutes';
			} else {
				return 'goods are unrelated';
			}
	}
};

export const xSymbol = (currentType: string, tex = false) => {
	switch (currentType) {
		case 'demand':
		case 'supply':
			return 'P';
		case 'income':
			return 'Y';
		case 'cross-price':
			return tex ? 'P_B' : 'PB';
	}
};
