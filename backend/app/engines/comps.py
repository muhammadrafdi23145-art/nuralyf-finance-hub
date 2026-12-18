import statistics
from app.schemas.comps import CompsRequest, CompsCalcResponse, PeerMetric

def run_comps_engine(req: CompsRequest) -> CompsCalcResponse:
    """Menghitung multiples perusahaan pembanding dan implied valuation secara eksak."""
    peer_metrics = []
    ev_ebitda_list = []
    pe_list = []

    for peer in req.peers:
        ev_ebitda = peer.ev / peer.ebitda
        pe_ratio = peer.market_cap / peer.net_income
        ev_ebitda_list.append(ev_ebitda)
        pe_list.append(pe_ratio)
        peer_metrics.append(
            PeerMetric(
                name=peer.name,
                ev_ebitda=round(ev_ebitda, 2),
                pe_ratio=round(pe_ratio, 2),
            )
        )

    ev_ebitda_mean = statistics.mean(ev_ebitda_list)
    ev_ebitda_median = statistics.median(ev_ebitda_list)
    ev_ebitda_min = min(ev_ebitda_list)
    ev_ebitda_max = max(ev_ebitda_list)

    pe_mean = statistics.mean(pe_list)
    pe_median = statistics.median(pe_list)

    implied_ev_median = req.target_ebitda * ev_ebitda_median
    implied_equity_ev_ebitda = max(0.0, implied_ev_median - req.target_net_debt)
    implied_equity_pe = req.target_net_income * pe_median

    return CompsCalcResponse(
        target_name=req.target_name,
        peer_metrics=peer_metrics,
        ev_ebitda_mean=round(ev_ebitda_mean, 2),
        ev_ebitda_median=round(ev_ebitda_median, 2),
        ev_ebitda_min=round(ev_ebitda_min, 2),
        ev_ebitda_max=round(ev_ebitda_max, 2),
        pe_mean=round(pe_mean, 2),
        pe_median=round(pe_median, 2),
        implied_ev_median=round(implied_ev_median, 2),
        implied_equity_ev_ebitda=round(implied_equity_ev_ebitda, 2),
        implied_equity_pe=round(implied_equity_pe, 2),
    )