/* eslint-disable */
Yve = (e, t, n, r) => {
  const { sameSideOrderValue: i, oppositeSideOrderValue: s } = Kve(
      n,
      r?.sign === -1,
    ),
    a = i * e;
  let o = s * e;
  if (!r?.position)
    return {
      sameSideOrderMargin: a,
      oppositeSideOrderMargin: o,
    };
  const c = r.position * t;
  if (r.margin_mode === xr.CROSS) o -= 2 * c * e;
  else {
    const u = r.allocated_margin + Io(r, t);
    o -= c * e + u;
  }
  return {
    sameSideOrderMargin: a,
    oppositeSideOrderMargin: o,
  };
};

Kve = (e, t) => {
  const [n, r] = xK(e.filter($ve), (a) => a.is_ask),
    i = r.reduce((a, o) => a + o.remaining_base_amount * o.price, 0),
    s = n.reduce((a, o) => a + o.remaining_base_amount * o.price, 0);
  return {
    sameSideOrderValue: t ? s : i,
    oppositeSideOrderValue: t ? i : s,
  };
};

$ve = (e) =>
  !e.reduce_only &&
  (e.type === Ze.Limit ||
    e.type === Ze.StopLossLimit ||
    e.type === Ze.TakeProfitLimit);

Io = (e, t) => e.position * (t - e.avg_entry_price) * e.sign;

j5(
  {
    0: {
      symbol: 'ETH',
      market_id: 0,
      market_type: 0,
      base_asset_id: 0,
      quote_asset_id: 0,
      size_extension_multiplier: 0,
      quote_extension_multiplier: 0,
      status: 'active',
      taker_fee: '0.0000',
      maker_fee: '0.0000',
      liquidation_fee: '1.0000',
      min_base_amount: '0.0050',
      min_quote_amount: '10.000000',
      order_quote_limit: '281474976.710655',
      supported_size_decimals: 4,
      supported_price_decimals: 2,
      supported_quote_decimals: 6,
      size_decimals: 4,
      price_decimals: 2,
      quote_multiplier: 1,
      default_initial_margin_fraction: 500,
      min_initial_margin_fraction: 200,
      maintenance_margin_fraction: 120,
      closeout_margin_fraction: 80,
      last_trade_price: 2927.65,
      daily_trades_count: 17661,
      daily_base_token_volume: 61100.4066,
      daily_quote_token_volume: 179013891.431547,
      daily_price_low: 2889.43,
      daily_price_high: 2983.99,
      daily_price_change: 0.013664702365701597,
      open_interest: 7721.3691,
      daily_chart: {},
      market_config: {
        market_margin_mode: 0,
        insurance_fund_account_index: 281474976710655,
        liquidation_mode: 0,
        force_reduce_only: false,
        trading_hours: '',
      },
      base_symbol: 'ETH',
      quote_symbol: 'USD',
    },
    1: {
      symbol: 'BTC',
      market_id: 1,
      market_type: 0,
      base_asset_id: 0,
      quote_asset_id: 0,
      size_extension_multiplier: 0,
      quote_extension_multiplier: 0,
      status: 'active',
      taker_fee: '0.0000',
      maker_fee: '0.0000',
      liquidation_fee: '1.0000',
      min_base_amount: '0.00020',
      min_quote_amount: '10.000000',
      order_quote_limit: '281474976.710655',
      supported_size_decimals: 5,
      supported_price_decimals: 1,
      supported_quote_decimals: 6,
      size_decimals: 5,
      price_decimals: 1,
      quote_multiplier: 1,
      default_initial_margin_fraction: 500,
      min_initial_margin_fraction: 200,
      maintenance_margin_fraction: 120,
      closeout_margin_fraction: 80,
      last_trade_price: 87050,
      daily_trades_count: 15812,
      daily_base_token_volume: 1298.49335,
      daily_quote_token_volume: 113385511.118148,
      daily_price_low: 86295.3,
      daily_price_high: 88220.5,
      daily_price_change: -0.32518835734078366,
      open_interest: 156.04341,
      daily_chart: {},
      market_config: {
        market_margin_mode: 0,
        insurance_fund_account_index: 281474976710655,
        liquidation_mode: 0,
        force_reduce_only: false,
        trading_hours: '',
      },
      base_symbol: 'BTC',
      quote_symbol: 'USD',
    },
    2: {
      symbol: 'SOL',
      market_id: 2,
      market_type: 0,
      base_asset_id: 0,
      quote_asset_id: 0,
      size_extension_multiplier: 0,
      quote_extension_multiplier: 0,
      status: 'active',
      taker_fee: '0.0000',
      maker_fee: '0.0000',
      liquidation_fee: '1.0000',
      min_base_amount: '0.050',
      min_quote_amount: '10.000000',
      order_quote_limit: '281474976.710655',
      supported_size_decimals: 3,
      supported_price_decimals: 3,
      supported_quote_decimals: 6,
      size_decimals: 3,
      price_decimals: 3,
      quote_multiplier: 1,
      default_initial_margin_fraction: 500,
      min_initial_margin_fraction: 400,
      maintenance_margin_fraction: 240,
      closeout_margin_fraction: 160,
      last_trade_price: 136.582,
      daily_trades_count: 12884,
      daily_base_token_volume: 132383.41,
      daily_quote_token_volume: 18237938.967513,
      daily_price_low: 134.944,
      daily_price_high: 140.788,
      daily_price_change: 1.0585332702990191,
      open_interest: 33005.823,
      daily_chart: {},
      market_config: {
        market_margin_mode: 0,
        insurance_fund_account_index: 281474976710655,
        liquidation_mode: 0,
        force_reduce_only: false,
        trading_hours: '',
      },
      base_symbol: 'SOL',
      quote_symbol: 'USD',
    },
  },
  {
    0: 2923.35,
  },
  {
    0: {
      market_id: 0,
      initial_margin_fraction: 454,
      sign: -1,
      position: 0.0069,
      avg_entry_price: 2937.57,
      margin_mode: 0,
      allocated_margin: 0,
      total_funding_paid_out: 0,
    },
    1: {
      market_id: 1,
      initial_margin_fraction: 322,
      sign: 1,
      position: 0,
      avg_entry_price: 0,
      margin_mode: 0,
      allocated_margin: 0,
      total_funding_paid_out: 0,
    },
  },
  {},
  10000.26,
  0.9157686210000001,
  -1,
  false,
);

R5 = (e, t, n, r, i, s, a, o) => {
  console.log(e, t, n, r, i, s, a, o);
  return i === null || s === null || !n
    ? null
    : Or(
        Math.max(
          0,
          i -
            s -
            Object.entries(e).reduce((c, [u, p]) => {
              const f = n[u],
                m = f?.sign === -1,
                g = t[u] ?? 0,
                _ = Ud(
                  f?.initial_margin_fraction ??
                    p.default_initial_margin_fraction,
                ),
                x = r[u] ?? [];
              if (!f?.position && x.length === 0) return c;
              const { sameSideOrderMargin: b, oppositeSideOrderMargin: w } =
                Jve(_, g, x, f);
              return Number(u) === a
                ? c + (o === m ? b : w)
                : c + Math.max(b, w);
            }, 0),
        ),
      );
};

Or = (e, t=2) => new u2(e).toDecimalPlaces(t, u2.ROUND_FLOOR).toNumber()
$8 = 1e4;
Ud = (e) => e / $8;
Jve = (e, t, n, r) => {
  const {sameSideOrderValue: i, oppositeSideOrderValue: s} = Zve(n, r?.sign === -1)
    , a = i * e;
  let o = s * e;
  if (!r?.position)
      return {
          sameSideOrderMargin: a,
          oppositeSideOrderMargin: o
      };
  const c = r.position * t;
  if (r.margin_mode === xr.CROSS)
      o -= 2 * c * e;
  else {
      const u = r.allocated_margin + Io(r, t);
      o -= c * e + u
  }
  return {
      sameSideOrderMargin: a,
      oppositeSideOrderMargin: o
  }
}
Zve = (e, t) => {
  const [n,r] = w$(e.filter(aQ), a => a.is_ask)
    , i = r.reduce( (a, o) => a + o.remaining_base_amount * o.price, 0)
    , s = n.reduce( (a, o) => a + o.remaining_base_amount * o.price, 0);
  return {
      sameSideOrderValue: t ? s : i,
      oppositeSideOrderValue: t ? i : s
  }
}
aQ = e => !e.reduce_only && (e.type === Ze.Limit || e.type === Ze.StopLossLimit || e.type === Ze.TakeProfitLimit)
Io = (e, t) => e.position * (t - e.avg_entry_price) * e.sign

l3e = We([go, K5, Qd, () => o3e, $C, KC, _s, gu], qe("selectPerpsAvailableToTrade", R5))
$C = We([IZ, JCe], qe("selectUserCrossTotalAccountValue", PC))
PC = (e, t) => e === null || t === null ? null : Or(e + t)
Or = (e, t=2) => new u2(e).toDecimalPlaces(t, u2.ROUND_FLOOR).toNumber()
IZ = We([EZ, e3e], qe("selectUserCrossCollateral", QX))
QX = (e, t) => e === null || t === null ? null : e - t
EZ = We([qC], qe("selectUserCollateral", e => e?.portfolioStats?.collateral ?? null))
qC = We([qQ, kt], qe("selectUserAccount", (e, t) => e[t]))
qQ = e => e.accounts
kt = e => e.accountIndex
e3e = We([VCe], qe("selectUserIsolatedCollateral", XX))
XX = e => e ? Object.values(e).reduce( (t, n) => n.allocated_margin + t, 0) : null
VCe = We([Qd], qe("selectUserIsolatedPositions", VQ))
VQ = e => e && W2.pickBy(e, t => t.margin_mode !== xr.CROSS)
Qd = We([qC], qe("selectRawUserPositions", e => e?.positions))
qC = We([qQ, kt], qe("selectUserAccount", (e, t) => e[t]))
JCe = We([A9, SZ], qe("selectUserCrossUnrealizedPnl", k_));
k_ = (e, t) => t ? Object.entries(t).reduce( (n, [r,i]) => {
  const s = e[r];
  return s === void 0 ? n : n + Io(i, s)
}
, 0) : null
A9 = K2([wZ, kp], qe("selectUserPositionsMarkPrices", (e, t) => VC(t, ({market_id: n}) => !!e[n]?.position)))
wZ = We([Qd], qe("selectUserPositions", HQ))
HQ = (e=aSe) => W2.pickBy(e, t => t.position !== 0)
kp = e => e.perpsMarketsStats
SZ = We([Qd], qe("selectUserCrossPositions", p9))
p9 = e => e && W2.pickBy(e, t => t.margin_mode === xr.CROSS)
KC = We([A9, SZ], qe("selectUserCrossInitialMarginReq", tQ))
tQ = (e, t) => t ? Object.entries(t).reduce( (n, [r,i]) => n + uu(i.position, e[r] ?? 0, i.initial_margin_fraction), 0) : null
uu = (e, t, n) => e * t * Ud(n)
$8 = 1e4
      , Ud = e => e / $8
_s = e => e.currentMarketId
gu = We([zl, zh, Ep], qe("selectPositionAwareIsShort", (e, t, n) => n.type === "closePosition" && t ? t.sign === 1 : e))
zl = We([sSe], qe("selectIsShort", e => e === td.Short))
function sSe(e, t) {
  return t?.direction ?? e.preferences.orderDirection
}
zh = We([Qd, _s], qe("selectUserCurrentMarketPosition", (e, t) => e?.[t]))
Ep = e => e.displayedForm

K5 = K2([G5, wZ, _s, kp], qe("selectUserOrderMarginMarkPrices", (e, t, n, r) => VC(r, ({market_id: i}) => !!t[i]?.position || !!e[i]?.length || i === n)))
G5 = We([qC], qe("selectUserActiveOrders", e => e?.activeOrders ?? zQ))
VC = (e, t) => Pde(h8(e, t), n => n.mark_price)
kp = e => e.perpsMarketsStats