import { ALLE_SKAAR } from '../engine/betingelse';
import { useCallback, useEffect, useState } from 'react';
import { hentKapitel, kapitler, navne, t, type TekstId } from '../content';
import {
  gemIndstillinger,
  gemSpil,
  hentGemtSpil,
  hentIndstillinger,
  nytSpil,
  STANDARD_AVATAR,
  type GemtSpil,
  type Indstillinger,
} from '../data/gem';
import { aktueltSted, kapitelSlut, naesteKapitel, spilVedIKapitler } from '../engine/kapitel';
import { saetMusik } from '../lyd/musik/afspiller';
import { saetEffekter } from '../lyd/effekter';
import { AvatarDesigner } from '../pages/AvatarDesigner';
import { GemmekodeVindue, IndlaesSide } from '../components/Gemmekode';
import { Intro } from '../pages/Intro';
import { Titelskaerm } from '../pages/Titelskaerm';
import { IndstillingerVindue } from '../components/IndstillingerVindue';
import { Kontekst } from '../components/Kontekst';
import { Laererkig } from '../pages/Laererkig';
import { Modal } from '../components/Modal';
import { OrdkortVindue } from '../components/OrdkortVindue';
import { Kvittering } from '../components/Kvittering';
import { Samling } from '../pages/Samling';
import { Verden } from '../pages/Verden';
import { Blaekdybet, dybetAabent } from '../pages/Blaekdybet';
import { Ikon } from '../components/Ikon';
import { Kapitelkort } from '../components/Kapitelkort';

type Skaerm = 'start' | 'intro' | 'ny-avatar' | 'ret-avatar' | 'verden' | 'indlaes' | 'laerer' | 'samling' | 'hop' | 'dybet';

/**
 * Til test: ?hop viser en liste over steder, ?hop=kaelder (et sted eller et trins id) starter direkte der.
 * Et hop-spil bliver aldrig gemt, så et rigtigt spil i browseren ikke bliver overskrevet.
 */
const HOP = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('hop') : null;
/** Til test: ?hop=dybet åbner Blækdybet med et gennemført spil, der ikke bliver gemt. */
const DYBET_TEST = HOP === 'dybet';
const HOP_SPIL = DYBET_TEST
  ? gennemfoertSpil()
  : HOP
    ? medHopValg(spilVedIKapitler(kapitler, HOP, nytSpil(STANDARD_AVATAR, { adjektiv: 0, dyr: 0 })))
    : null;
function gennemfoertSpil(): GemtSpil | null {
  const sidste = [...kapitler].sort((a, b) => b.kapitel - a.kapitel)[0];
  const s = spilVedIKapitler(kapitler, sidste.trin[sidste.trin.length - 1].id, nytSpil(STANDARD_AVATAR, { adjektiv: 0, dyr: 0 }));
  return s ? { ...s, trin: sidste.trin.length } : null;
}

/** Til test med ?hop: &valg=a,b sætter valg, &venlighed=n sætter Klattens venlighed, og &skaar=alle giver alle hukommelsesskår. */
function medHopValg(spil: GemtSpil | null): GemtSpil | null {
  if (!spil || typeof location === 'undefined') return spil;
  const q = new URLSearchParams(location.search);
  const valg = (q.get('valg') ?? '').split(',').filter(Boolean);
  const venlighed = Number(q.get('venlighed') ?? spil.venlighed);
  const skaar = q.get('skaar') === 'alle' ? [...ALLE_SKAAR] : spil.skaar;
  return { ...spil, skaar, valg: { ...spil.valg, ...Object.fromEntries(valg.map((v) => [v, 'ja'])) }, venlighed: Number.isFinite(venlighed) ? venlighed : spil.venlighed };
}

export function App() {
  const [skaerm, setSkaerm] = useState<Skaerm>(DYBET_TEST ? 'dybet' : HOP_SPIL ? 'verden' : HOP !== null ? 'hop' : 'start');
  const [spil, setSpil] = useState<GemtSpil | null>(() => HOP_SPIL ?? hentGemtSpil());
  const [indstillinger, setIndstillinger] = useState<Indstillinger>(() => hentIndstillinger());
  const [ordkort, setOrdkort] = useState<string | null>(null);
  const [visIndstillinger, setVisIndstillinger] = useState(false);
  const [visMenu, setVisMenu] = useState(false);
  const [gemmekode, setGemmekode] = useState<{ del?: number } | null>(null);
  /** Kort besked, når en del er klaret. Gem ligger i menuen (Henrik, 8. november 2026), så der kommer ingen pop op. */
  const [kvittering, setKvittering] = useState<string | null>(null);
  const skjulKvittering = useCallback(() => setKvittering(null), []);
  const [bekraeftNyt, setBekraeftNyt] = useState(false);
  const [ventendeIndlaes, setVentendeIndlaes] = useState<GemtSpil | null>(null);
  /** Hvor introen fører hen: til et nyt spil eller tilbage til forsiden. */
  const [efterIntro, setEfterIntro] = useState<'ny-avatar' | 'start'>('ny-avatar');

  function visIntro(efter: 'ny-avatar' | 'start') {
    setEfterIntro(efter);
    setSkaerm('intro');
  }

  useEffect(() => {
    const r = document.documentElement;
    r.dataset.skrift = indstillinger.skrift;
    r.dataset.stoerrelse = String(indstillinger.stoerrelse);
  }, [indstillinger]);

  function opdater(s: GemtSpil) {
    setSpil(s);
    if (!HOP_SPIL) gemSpil(s);
  }

  function skiftIndstillinger(i: Indstillinger) {
    setIndstillinger(i);
    gemIndstillinger(i);
  }

  function visOrdkort(id: string) {
    setOrdkort(id);
    if (spil && !spil.samling.includes(id)) opdater({ ...spil, samling: [...spil.samling, id] });
  }

  function brugIndlaest(s: GemtSpil) {
    opdater(s);
    visKort('fortsat');
    setVentendeIndlaes(null);
    setSkaerm('verden');
  }

  const kapitel = spil ? hentKapitel(spil.kapitel) : undefined;
  const slut = !!(spil && kapitel && kapitelSlut(spil, kapitel));

  // Baggrundsmusik: stedets egen sang i verden, ellers forsidens.
  const musikTema =
    skaerm === 'intro'
      ? 'intro'
      : skaerm === 'verden' && spil && kapitel
        ? kapitel.steder[aktueltSted(spil, kapitel)]?.tema ?? 'forside'
        : skaerm === 'dybet'
          ? 'siden'
          : 'forside';
  useEffect(() => {
    saetMusik({ tema: musikTema, til: indstillinger.musik, styrke: indstillinger.musikStyrke, mild: indstillinger.mindreUhygge });
  }, [musikTema, indstillinger.musik, indstillinger.musikStyrke, indstillinger.mindreUhygge]);
  useEffect(() => {
    saetEffekter({ til: indstillinger.effekter, styrke: indstillinger.effektStyrke, mild: indstillinger.mindreUhygge });
  }, [indstillinger.effekter, indstillinger.effektStyrke, indstillinger.mindreUhygge]);
  /** Titelkortet: når et kapitel begynder ('start'), eller når man fortsætter et spil ('fortsat'). Ikke i hop-test. */
  const [kapitelkort, setKapitelkort] = useState<'start' | 'fortsat' | null>(null);
  const visKort = (k: 'start' | 'fortsat') => !HOP_SPIL && setKapitelkort(k);

  /**
   * Når et kapitel slutter, går eleven direkte videre til næste kapitel (Henrik, 16. november 2026).
   * En kort besked siger, at kapitlet er slut og spillet gemt, og nævner nye ting til udseendet.
   * Efter det sidste kapitel vises samlingen med fyrtårnet som før.
   */
  function naesteKapitelNu(s: GemtSpil) {
    const n = naesteKapitel(kapitler, s.kapitel);
    if (!n) {
      setSkaerm('samling');
      return;
    }
    const nu = kapitler.find((k) => k.kapitel === s.kapitel);
    const fundet = (nu?.trin ?? []).flatMap((x) => x.laaserOp ?? []).filter((id) => s.laasteOp.includes(id));
    const besked = [t('kapitel.slut.kvittering', { nr: s.kapitel })];
    if (fundet.length) besked.push(t('kapitel.slut.fundet', { ting: fundet.map((id) => t(`samling.ting.${id}` as TekstId)).join(', ') }));
    setKvittering(besked.join(' '));
    opdater({ ...s, kapitel: n.kapitel, trin: 0, trinFremskridt: 0 });
    visKort('start');
  }
  const vindueAabent = !!(ordkort || visIndstillinger || visMenu || gemmekode || kapitelkort);

  return (
    <Kontekst.Provider value={{ indstillinger, visOrdkort }}>
      {skaerm === 'start' && (
        <Titelskaerm fod={t('app.pladsholder')}>
          <div className="startknapper">
            {spil && (
              <button
                type="button"
                className="knap knap-primaer"
                onClick={() => {
                  visKort('fortsat');
                  setSkaerm('verden');
                }}
                autoFocus
              >
                <Ikon navn="stoevler" />
              {t('start.fortsaet')}
              </button>
            )}
            <button
              type="button"
              className={`knap ${spil ? '' : 'knap-primaer'}`}
              onClick={() => (spil ? setBekraeftNyt(true) : visIntro('ny-avatar'))}
              autoFocus={!spil}
            >
              <Ikon navn="slaa" />
              {t('start.nyt')}
            </button>
            {dybetAabent(spil) && (
              <button type="button" className="knap knap-dybet" onClick={() => setSkaerm('dybet')}>
                {t('start.dybet')}
              </button>
            )}
            <button type="button" className="knap" onClick={() => setSkaerm('indlaes')}>
              <Ikon navn="noegle" />
              {t('start.indlaes')}
            </button>
            <button type="button" className="knap" onClick={() => setVisIndstillinger(true)}>
              <Ikon navn="tandhjul" />
              {t('start.indstillinger')}
            </button>
            <button type="button" className="knap knap-diskret" onClick={() => visIntro('start')}>
              <Ikon navn="film" />
              {t('start.intro')}
            </button>
            <button type="button" className="knap knap-diskret" onClick={() => setSkaerm('laerer')}>
              <Ikon navn="laerer" />
              {t('start.laererkig')}
            </button>
          </div>
        </Titelskaerm>
      )}

      {skaerm === 'hop' && (
        <main className="side start">
          <h1 className="titel">{t('hop.overskrift')}</h1>
          <p>{t('hop.forklaring')}</p>
          {kapitler.map((k) => (
            <section key={k.kapitel}>
              <h2>{t('hop.kapitel', { nr: k.kapitel, titel: k.titel })}</h2>
              <ul className="hop-liste">
                {Object.entries(k.steder).map(([id, sted]) => (
                  <li key={id}>
                    <a className="knap" href={`?hop=${id}`}>
                      {sted.navn}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <a href="./">{t('hop.forside')}</a>
        </main>
      )}

      {skaerm === 'intro' && <Intro onFaerdig={() => setSkaerm(efterIntro)} />}

      {skaerm === 'ny-avatar' && (
        <AvatarDesigner
          ny
          avatar={STANDARD_AVATAR}
          navn={{
            adjektiv: Math.floor(Math.random() * navne.adjektiver.length),
            dyr: Math.floor(Math.random() * navne.dyr.length),
          }}
          laasteOp={[]}
          onAnnuller={() => setSkaerm('start')}
          onFaerdig={(avatar, navn) => {
            opdater(nytSpil(avatar, navn));
            visKort('start');
            setSkaerm('verden');
          }}
        />
      )}

      {skaerm === 'ret-avatar' && spil && (
        <AvatarDesigner
          ny={false}
          avatar={spil.avatar}
          navn={spil.avatarnavn}
          laasteOp={spil.laasteOp}
          onAnnuller={() => setSkaerm('verden')}
          onFaerdig={(avatar, navn) => {
            opdater({ ...spil, avatar, avatarnavn: navn });
            setSkaerm('verden');
          }}
        />
      )}

      {skaerm === 'verden' && spil && HOP_SPIL && (
        <p className="hop-banner" role="status">
          {t('hop.test')}
        </p>
      )}

      {skaerm === 'verden' && spil && (
        <Verden
          spil={spil}
          opdater={opdater}
          indstillinger={indstillinger}
          andetVindueAabent={vindueAabent}
          onMenu={() => setVisMenu(true)}
          onDelSlut={(del) => setKvittering(t('gem.del.kvittering', { nr: del }))}
          onKapitelSlut={naesteKapitelNu}
          onLangsomGrafik={() => skiftIndstillinger({ ...indstillinger, grafik: 'hurtig' })}
        />
      )}

      {skaerm === 'verden' && spil && kapitel && kapitelkort && (
        <Kapitelkort
          kapitel={kapitel}
          fortsat={kapitelkort === 'fortsat'}
          naeste={kapitel.trin.slice(spil.trin).find((x) => x.opgavetekst)?.opgavetekst}
          skaar={spil.skaar.length}
          onVidere={() => setKapitelkort(null)}
        />
      )}

      {skaerm === 'samling' && spil && (
        <Samling
          spil={spil}
          kapitelSlut={slut}
          onTilbage={() => setSkaerm(slut ? 'start' : 'verden')}
          onSpilIgen={() => {
            opdater({ ...spil, trin: 0, trinFremskridt: 0 });
            setSkaerm('verden');
          }}
          naesteNr={slut ? naesteKapitel(kapitler, spil.kapitel)?.kapitel : undefined}
          onNaeste={() => {
            const n = naesteKapitel(kapitler, spil.kapitel);
            if (!n) return;
            opdater({ ...spil, kapitel: n.kapitel, trin: 0, trinFremskridt: 0 });
            visKort('start');
            setSkaerm('verden');
          }}
        />
      )}

      {skaerm === 'dybet' && spil && <Blaekdybet spil={spil} opdater={opdater} onTilbage={() => setSkaerm('start')} />}

      {skaerm === 'indlaes' && (
        <IndlaesSide
          onTilbage={() => setSkaerm('start')}
          onIndlaest={(s) => (hentGemtSpil() ? setVentendeIndlaes(s) : brugIndlaest(s))}
        />
      )}

      {skaerm === 'laerer' && (
        <Laererkig
          onLuk={() => {
            setSpil(hentGemtSpil());
            setSkaerm('start');
          }}
        />
      )}

      {bekraeftNyt && (
        <Modal titel={t('start.nyt')} onLuk={() => setBekraeftNyt(false)}>
          <p>{t('start.overskriv')}</p>
          <div className="knaprad">
            <button type="button" className="knap" onClick={() => setBekraeftNyt(false)} autoFocus>
              {t('start.overskriv.nej')}
            </button>
            <button
              type="button"
              className="knap knap-fare"
              onClick={() => {
                setBekraeftNyt(false);
                visIntro('ny-avatar');
              }}
            >
              {t('start.overskriv.ja')}
            </button>
          </div>
        </Modal>
      )}

      {ventendeIndlaes && (
        <Modal titel={t('gem.indlaes.titel')} onLuk={() => setVentendeIndlaes(null)}>
          <p>{t('start.overskriv')}</p>
          <div className="knaprad">
            <button type="button" className="knap" onClick={() => setVentendeIndlaes(null)} autoFocus>
              {t('start.overskriv.nej')}
            </button>
            <button type="button" className="knap knap-fare" onClick={() => brugIndlaest(ventendeIndlaes)}>
              {t('start.overskriv.ja')}
            </button>
          </div>
        </Modal>
      )}

      {visMenu && spil && (
        <Modal titel={t('menu.titel')} onLuk={() => setVisMenu(false)} klasse="menu-skuffe">
          <h2>{t('menu.titel')}</h2>
          <div className="menu">
            <button type="button" className="knap" autoFocus onClick={() => { setVisMenu(false); setGemmekode({}); }}>
              <Ikon navn="noegle" />
              {t('menu.gem')}
            </button>
            <button type="button" className="knap" onClick={() => { setVisMenu(false); setSkaerm('samling'); }}>
              <Ikon navn="bog" />
              {t('menu.samling')}
            </button>
            <button type="button" className="knap" onClick={() => { setVisMenu(false); setSkaerm('ret-avatar'); }}>
              <Ikon navn="stoevler" />
              {t('menu.avatar')}
            </button>
            <button type="button" className="knap" onClick={() => { setVisMenu(false); setVisIndstillinger(true); }}>
              <Ikon navn="tandhjul" />
              {t('menu.indstillinger')}
            </button>
            <button type="button" className="knap" onClick={() => { setVisMenu(false); setSkaerm('start'); }}>
              <Ikon navn="lygte" />
              {t('menu.forside')}
            </button>
            <button type="button" className="knap knap-primaer" onClick={() => setVisMenu(false)}>
              <Ikon navn="kort" />
              {t('menu.luk')}
            </button>
          </div>
          <p className="lille-tekst">{t('verden.styring')}</p>
        </Modal>
      )}

      {gemmekode && spil && <GemmekodeVindue spil={spil} del={gemmekode.del} onLuk={() => setGemmekode(null)} />}
      {kvittering && skaerm === 'verden' && <Kvittering tekst={kvittering} onSkjul={skjulKvittering} luk={t('kvittering.luk')} />}
      {visIndstillinger && (
        <IndstillingerVindue
          indstillinger={indstillinger}
          onSkift={skiftIndstillinger}
          onLuk={() => setVisIndstillinger(false)}
        />
      )}
      {ordkort && <OrdkortVindue id={ordkort} onLuk={() => setOrdkort(null)} />}
    </Kontekst.Provider>
  );
}
