const _e = {
  mids: {
    AAVE: 294.5,
    ACE: 0.5764,
    ADA: 0.835285,
    AI: 0.21543,
    AI16Z: 0.15253,
    AIXBT: 0.14891,
    ALGO: 0.275785,
    ALT: 0.034061,
    ANIME: 0.019515,
    APE: 0.63416,
    APT: 4.83,
    AR: 7.678,
    ARB: 0.45052,
    ATOM: 4.7495,
    AVAX: 24.7205,
    AXL: 0.9747,
    BABY: 0.058228,
    BADGER: 1.2315,
    BANANA: 29.1745,
    BERA: 2.2127,
    BIGTIME: 0.065776,
    BIO: 0.062647,
    BLAST: 0.003223,
    BLUR: 0.105165,
    BLZ: 0.069811,
    BNB: 781.885,
  },
  webData: {
    clearinghouseState: {
      marginSummary: {
        accountValue: 22.108563,
        totalNtlPos: 0,
        totalRawUsd: 22.108563,
        totalMarginUsed: 0,
      },
      crossMarginSummary: {
        accountValue: 22.108563,
        totalNtlPos: 0,
        totalRawUsd: 22.108563,
        totalMarginUsed: 0,
      },
      crossMaintenanceMarginUsed: 0,
      withdrawable: 22.108563,
      assetPositions: [],
      time: 1753547832318,
    },
    leadingVaults: [],
    totalVaultEquity: 0,
    openOrders: [],
    agentAddress: '0x603f066869d2e7a3784cbf390d01748c8b07c460',
    agentValidUntil: 1754749662858,
    cumLedger: 999,
    meta: {
      universe: [
        {
          szDecimals: 2,
          name: 'SOL',
          maxLeverage: 10,
          marginTableId: 10,
        },
        {
          szDecimals: 2,
          name: 'APT',
          maxLeverage: 3,
          marginTableId: 3,
        },
        {
          szDecimals: 2,
          name: 'ATOM',
          maxLeverage: 10,
          marginTableId: 55,
        },
        {
          szDecimals: 5,
          name: 'BTC',
          maxLeverage: 40,
          marginTableId: 54,
        },
      ],
      marginTables: [
        [
          50,
          {
            description: '',
            marginTiers: [
              {
                lowerBound: 0,
                maxLeverage: 50,
              },
            ],
          },
        ],
        [
          51,
          {
            description: 'test 50x',
            marginTiers: [
              {
                lowerBound: 0,
                maxLeverage: 50,
              },
              {
                lowerBound: 10000,
                maxLeverage: 20,
              },
              {
                lowerBound: 100000,
                maxLeverage: 5,
              },
            ],
          },
        ],
        [
          52,
          {
            description: 'tiered 10x',
            marginTiers: [
              {
                lowerBound: 0,
                maxLeverage: 10,
              },
              {
                lowerBound: 20000,
                maxLeverage: 5,
              },
              {
                lowerBound: 100000,
                maxLeverage: 3,
              },
            ],
          },
        ],
        [
          53,
          {
            description: 'tiered 25x',
            marginTiers: [
              {
                lowerBound: 0,
                maxLeverage: 25,
              },
              {
                lowerBound: 20000,
                maxLeverage: 10,
              },
              {
                lowerBound: 50000,
                maxLeverage: 5,
              },
              {
                lowerBound: 200000,
                maxLeverage: 3,
              },
            ],
          },
        ],
        [
          54,
          {
            description: 'tiered 40x',
            marginTiers: [
              {
                lowerBound: 0,
                maxLeverage: 40,
              },
              {
                lowerBound: 10000,
                maxLeverage: 25,
              },
              {
                lowerBound: 50000,
                maxLeverage: 10,
              },
              {
                lowerBound: 100000,
                maxLeverage: 5,
              },
              {
                lowerBound: 300000,
                maxLeverage: 3,
              },
            ],
          },
        ],
        [
          55,
          {
            description: 'tiered 10x (2)',
            marginTiers: [
              {
                lowerBound: 0,
                maxLeverage: 10,
              },
              {
                lowerBound: 10000,
                maxLeverage: 5,
              },
            ],
          },
        ],
      ],
    },
    assetCtxs: [
      {
        funding: 0.0001337836,
        openInterest: 13168.94,
        prevDayPx: 179.01,
        dayNtlVlm: 154426.9521,
        premium: 0.0021399551,
        oraclePx: 187.06,
        markPx: 187.5,
        midPx: 187.505,
        impactPxs: [187.4603, 187.51],
        dayBaseVlm: 835.1,
      },
      {
        funding: 0.0000125,
        openInterest: 14353.28,
        prevDayPx: 4.7153,
        dayNtlVlm: 1223.661459,
        premium: 0,
        oraclePx: 4.831,
        markPx: 4.8294,
        midPx: 4.83,
        impactPxs: [4.829, 4.8311],
        dayBaseVlm: 257.94,
      },
      {
        funding: 0.0000125,
        openInterest: 52581.96,
        prevDayPx: 4.6964,
        dayNtlVlm: 15.980121,
        premium: -0.0003787082,
        oraclePx: 4.753,
        markPx: 4.7498,
        midPx: 4.7505,
        impactPxs: [4.7498, 4.7512],
        dayBaseVlm: 3.39,
      },
      {
        funding: 0.0000125,
        openInterest: 32.01002,
        prevDayPx: 116000,
        dayNtlVlm: 570518.7408100001,
        premium: 0.0005080569,
        oraclePx: 118097,
        markPx: 118180,
        midPx: 118173.5,
        impactPxs: [118157, 118199.9],
        dayBaseVlm: 4.8552,
      },
    ],
    serverTime: 1753547832318,
    isVault: false,
    user: '0x037d8cef56de0f70f7870d4d9dd41974efa9f94b',
    twapStates: [],
    spotState: {
      balances: [
        {
          coin: 'USDC',
          token: 0,
          total: 995.23727294,
          hold: 0,
          entryNtl: 0,
        },
        {
          coin: 'HYPE',
          token: 1105,
          total: 0.079789,
          hold: 0,
          entryNtl: 12.060298,
        },
      ],
    },
    perpsAtOpenInterestCap: ['TIA'],
  },
  leverage: {
    type: 'cross',
    value: 10,
  },
  sz: 0.17,
  userLimitPx: null,
  isBuyOrder: true,
  coin: 'SOL',
  book: {
    bids: [
      {
        px: 187.5,
        sz: 0.3,
        cumSz: 0.3,
        cumNtl: 56.25,
      },
      {
        px: 187.44,
        sz: 151.22,
        cumSz: 151.52,
        cumNtl: 28400.9268,
      },
      {
        px: 187.42,
        sz: 310.41,
        cumSz: 461.93000000000006,
        cumNtl: 86577.96900000001,
      },
      {
        px: 187.37,
        sz: 303.55,
        cumSz: 765.48,
        cumNtl: 143454.1325,
      },
    ],
    asks: [
      {
        px: 187.51,
        sz: 39.1,
        cumSz: 39.1,
        cumNtl: 7331.641,
      },
      {
        px: 187.55,
        sz: 146.46,
        cumSz: 185.56,
        cumNtl: 34800.21400000001,
      },
      {
        px: 187.63,
        sz: 148.46,
        cumSz: 334.02,
        cumNtl: 62655.76380000001,
      },
      {
        px: 187.84,
        sz: 76.45,
        cumSz: 410.46999999999997,
        cumNtl: 77016.1318,
      },
      {
        px: 187.86,
        sz: 73.81,
        cumSz: 484.28,
        cumNtl: 90882.0784,
      },
    ],
  },
  isReduceOnly: false,
  maxSlippage: 0.08,
};

// 核心方法
export function jt(e) {
  var t, n, r;
  let {
    mids: i,
    webData: o,
    leverage: a,
    sz: s,
    userLimitPx: l,
    isBuyOrder: c,
    coin: u,
    book: d,
    isReduceOnly: h,
    maxSlippage: p,
  } = e;
  if ((0, q.a6)(u)) return null;
  const {
      clearinghouseState: { assetPositions: f },
      meta: g,
      assetCtxs: m,
    } = o,
    y = xe(u, g.universe),
    v = Ae(u, f),
    b = i[u],
    w = m[y],
    C = null === (t = g.universe[y]) || void 0 === t ? void 0 : t.marginTableId,
    x = (function (e, t) {
      if (!e) return;
      let n;
      var r;
      if (
        ((n =
          e <= 50
            ? {
                description: '',
                marginTiers: [
                  {
                    lowerBound: 0,
                    maxLeverage: e,
                  },
                ],
              }
            : null === (r = t.marginTables[e - 50]) || void 0 === r
              ? void 0
              : r[1]),
        !n)
      )
        return;
      let i = 0;
      const o = [];
      for (let a = 0; a < n.marginTiers.length; a++) {
        const e = n.marginTiers[a],
          t = n.marginTiers[a + 1];
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        (o.push({
          lowerBound: e.lowerBound,
          upperBound: null === t || void 0 === t ? void 0 : t.lowerBound,
          maxLeverage: e.maxLeverage,
          maintenanceDeduction: i,
        }),
          t &&
            (i +=
              t.lowerBound * (1 / Gt(t.maxLeverage) - 1 / Gt(e.maxLeverage))));
      }
      return o;
    })(C, g);
  if (void 0 === b || void 0 === w || null === d || void 0 === x || null === a)
    return (
      console.log(
        'Missing data for liquidation px, returning null',
        b,
        w,
        d,
        C,
        x,
        g.marginTables,
        a,
        y,
      ),
      null
    );
  const S =
      null !== (n = null === v || void 0 === v ? void 0 : v.szi) && void 0 !== n
        ? n
        : 0,
    { accountValue: A } = o.clearinghouseState.crossMarginSummary,
    E = o.clearinghouseState.crossMaintenanceMarginUsed,
    { floatSide: k } = ye(c),
    I = h ? ((j = s), (T = S) * k >= 0 ? 0 : Math.min(Math.abs(T), j)) : s;
  var T, j;
  const P = S + k * I,
    _ = Math.abs(P);
  let O = w.markPx;
  const M = A - E + It(Tt(x, Math.abs(S) * O), Math.abs(S) * O);
  // eslint-disable-next-line @typescript-eslint/no-unused-expressions
  null !== l && l > O !== c && (O = l);
  const N = null !== (r = le(u, g.universe, null)) && void 0 !== r ? r : 0,
    { clearingPx: L } = (function (e, t, n, r, i, o, a, s) {
      const l = i ? r.asks : r.bids;
      let c = 0,
        u = 0;
      const d = null !== e && void 0 !== e ? e : (0, R.AS)(t, i, a, o, s);
      for (const h of l) {
        const e = h.sz,
          t = h.px;
        if (i ? t > d : t < d) break;
        if (u + e >= n)
          return (
            (c += (n - u) * t),
            {
              orderNtl: c,
              clearingPx: t,
            }
          );
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        ((u += e), (c += e * t));
      }
      return {
        orderNtl: c + (n - u) * d,
        clearingPx: d,
      };
    })(l, b, I, d, c, p, N, !1),
    D = L * _,
    { floatSide: B } = ye(P > 0),
    U =
      'isolated' === a.type
        ? (function (e, t, n, r, i, o, a, s) {
            let l = t * i,
              c = n.rawUsd;
            if (0 !== r && l > 0 !== r > 0) {
              const t = Math.min(Math.abs(l), Math.abs(r)),
                n = l < 0 ? -t : t;
              // eslint-disable-next-line @typescript-eslint/no-unused-expressions
              ((c -= (c + e * r) * (t / Math.abs(r))),
                (l -= n),
                (r += n),
                (c -= e * n));
            }
            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            (0 !== r && l > 0 !== r > 0) ||
              ((c += Math.abs(e * l) / n.value), (r += l), (c -= e * l));
            return (
              0 === r && (c = 0),
              gt({
                markPx: e,
                floatSide: a > 0 ? 1 : -1,
                liveAccountValue: a * e + c,
                totalNtlPos: o,
                absPosition: Math.abs(a),
                leverage: n.value,
                tiers: s,
              })
            );
          })(O, k, a, S, I, D, P, x)
        : gt({
            markPx: O,
            floatSide: B,
            liveAccountValue: M,
            totalNtlPos: D,
            absPosition: _,
            leverage: a.value,
            tiers: x,
          }),
    z = ft(U, null !== N && void 0 !== N ? N : 0);
  return {
    estimatedLiquidationPx: z,
    explanation:
      'N/A' === z
        ? (0, X.jsx)(W.Z, {
            id: 'liquidation.price.explanation',
          })
        : void 0,
  };
}

function ye(e) {
  return e
    ? {
        name: 'Long',
        side: fe.Bid,
        floatSide: 1,
      }
    : {
        name: 'Short',
        side: fe.Ask,
        floatSide: -1,
      };
}

function It(e, t) {
  return t / Gt(e.maxLeverage) - e.maintenanceDeduction;
}
function Tt(e, t) {
  for (const n of e)
    if (t >= n.lowerBound && (void 0 === n.upperBound || t < n.upperBound))
      return n;
  return (
    console.error('unable to find margin tier', e, t),
    {
      lowerBound: 0,
      maxLeverage: 50,
      maintenanceDeduction: 0,
    }
  );
}

function Gt(e) {
  return 2 * e;
}

function gt(e) {
  let {
    markPx: t,
    floatSide: n,
    liveAccountValue: r,
    totalNtlPos: i,
    absPosition: o,
    leverage: a,
    tiers: s,
  } = e;
  if (0 === o) return null;
  const l = Tt(s, i),
    c = Math.max(r, i / Math.min(a, l.maxLeverage));
  let u = null;
  for (const d of s) {
    const e = 1 - n / Gt(d.maxLeverage),
      r = t - (n * (c - It(d, i))) / o / e;
    if (r <= 0 || r > 1e15) continue;
    const a = r * o;
    if (a >= d.lowerBound && (void 0 === d.upperBound || a < d.upperBound)) {
      u = r;
      break;
    }
  }
  return u;
}

const R = {
  AS: function u(e, t, n, i, o) {
    const { floatSide: a } = (0, ye)(t);
    let s = null !== i && void 0 !== i ? i : c;
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    t || (s = Math.min(s, 0.7));
    const l = e * (1 + a * s);
    return (0, Ne)(l, n, o, 'floor');
  },
};

function Ne(e, t, n) {
  let r =
    arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 'round';
  return Re(e, De(e, t, n), r);
}

function Re(e, t) {
  let n =
    arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 'round';
  const r = Math.pow(10, t),
    [i, o] = (function (e) {
      switch (e) {
        case 'round':
          return [Math.round, 0];
        case 'floor':
          return [Math.floor, 1e-9];
        case 'ceil':
          return [Math.ceil, -1e-9];
      }
    })(n);
  return i(e * r + o) / r;
}

const Jt = 5;
function De(e, t, n) {
  const r = Math.abs(e),
    i = Jt - Math.floor(Math.log(r) / Math.log(10)) - 1;
  return Math.max(0, Math.min(i, Me(n) - t));
}

function Me(e) {
  return e ? 8 : 6;
}

function ft(e, t) {
  return null === e ? 'N/A' : ''.concat(Be(e, t, !1));
}

function Be(e, t, n) {
  return Ue(e, De(e, t, n));
}

function Ue(e, t, n) {
  return We(e)
    ? ''
    : e.toLocaleString(H.DW, {
        minimumFractionDigits: null !== t && void 0 !== t ? t : 0,
        maximumFractionDigits: null !== t && void 0 !== t ? t : 10,
        notation: n ? 'compact' : void 0,
      });
}

function We(e) {
  return null === e || void 0 === e || Number.isNaN(e);
}
