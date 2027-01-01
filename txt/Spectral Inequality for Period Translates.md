## Spectral Inequality for Period Translates:
Frame Bounds, Evaluation–Interpolation, and the Functional Analogue

Everything starts with a question.

After reading OpenAI's Schanuel's conjecture proof

{add link https://github.com/openai/math/blob/main/preprints/Schanuels-conjecture-December-11-2026/paper.pdf | Schanuel's Conjecture}

{add link https://github.com/openai/math/blob/main/history.md | OpenAI Math history}

why can one part of Schanuel's conjecture be read as a frame/spectral inequality?  
Where does the width reading hold, where does it break, and where does arithmetic still have to enter?

The honest correction is important(correction from previous version): the 9-page paper does **not** say that Schanuel's inequality is equivalent to a mean-width inequality. It isolates only the **spanning step** of the proof in [S]. Width alone is the wrong direction; a frame operator gives the usable inequality. And the "price" has a second, intrinsic reading that needs no tensors at all: **ρ is a worst-case norming constant for polynomials, and the width is its Gaussian average-case twin.**

## The one-sentence version

**Price the period data spectrally.** Take \(z\) and \(e^z\) together with their Galois translates in every degree \(d\). Work not in the full polynomial dual, but in the quotient
\[
Q_d=A_d/I_d(H),
\]
where \(I_d\) consists of polynomials vanishing on the Zariski closure \(H\) of the arithmetic Galois image. For a finite height-truncated set \(S_{k,d}\subset Q_d^*\), form the frame operator
\[
F_{k,d}=\sum_{v\in S_{k,d}}vv^*
\]
and the symmetrized inradius \(\rho_{k,d}\). Then
\[
\left(\rho_{k,d}^2\ge \lambda_{\min}(F_{k,d})/N_{k,d}\right),
\]
with the sharper two-sided certificate
\[
\left(\sqrt{\lambda_{\min}(F)/N}\le \rho\le\sqrt{\lambda_{\min}(F)}\right)
\]
for a finite spanning set. In particular, interpolation weights are \(O(1/\rho)\), not \(O(\rho^{-q})\).

Schanuel's inequality
\[
\mathrm{trdeg}_{\mathbb{Q}}\mathbb{Q}(z,e^z)\ge\mathrm{rk}_{\mathbb{Q}}z
\]
therefore becomes, for its spanning step only: **the quotient period hulls have positive inradius**. The average width alone does not prove this; explicit counterexamples below show why.

### Some analogies (not accurate, but useful)

Imagine a hall with many doorways of different widths. The *mean width* is the average doorway width; the *inradius* \(\rho_d\) is the narrowest doorway. Passing through needs the narrowest doorway \(>0\) — a high average with one blocked door (an annihilator direction \(u\) with \(\langle u,v_g\rangle=0\) for all \(g\)) still means no passage: failure to span. School version: average \(80\%\) with one failed subject is still a fail in that subject; Schanuel needs *every* direction (every degree \(d\), every direction \(u\)) open.

{add photo inradius_sym_beige.png}
*Figure: symmetrized hull \(S_{\mathrm{sym}}\) (schematic). The red circle is the inradius \(\rho_d\);
every width direction is at least \(2\rho_d\), and the mean width (price) averages these widths: \(\mathcal P_d\ge C_D\rho_d\).*

## Two mechanisms are in place

**A — spanning ([S]).** Schanuel's conjecture says \(z\) and \(e^z\) are as independent as the rational rank of \(z\) allows. The proof strategy in [S] §3 writes
\[
z_j=\int e^{sz_j}\,du/u,
\]
adjoins the loop period \(\theta=2\pi i\), and considers polynomials \(A_d\) of degree \(\le d\). Galois translates of evaluation at the identity span the **quotient dual** \(Q_d^*\) — because the arithmetic image is Zariski dense in the group \(H\) cut out by
\[
\lambda b=r_\lambda(a-1).
\]
Spanning is one engine of the proof; orbit estimates and the fixed-line test are separate inputs.

**B — width as price ([E]), with a warning.** On a Euclidean flat, a shared label on sites \(V\) costs exactly \(W(V)\) ([E] Thm. 5.3). But placing a hull in a flat by hand makes “price = width” tautological. The 9-page paper therefore does not rest on that placement. Its usable object is the frame operator; width is an averaged shadow, and the reverse comparison needs explicit isotropy.

**The meeting question, corrected:** does spanning become a computable spectral inequality? The answer is yes for the lower bound
\[
\rho_{k,d}^2\ge \lambda_{\min}(F_{k,d})/N_{k,d},
\]
and no for naive average width.

## The functional: what to measure, and why symmetrize (and quotient)

In degree \(d\), let \(v_g=e_0\circ\pi(g)\) be the translates. Work in
\[
V_{k,d}=Q_d^*\otimes\mathbb{R}
\]
with the lattice-normalized monomial metric (positivity is norm-independent; quantitative constants are not). For a finite height-truncated set \(S_{k,d}\):

- \(S=\{v_g\}\): the raw cloud;
- \(S_{\mathrm{sym}}=\{\pm v_g\}\): the cloud plus its mirror image through the origin;
- \(\rho_{k,d}=\min_{\|u\|=1}\max_g|\langle u,v_g\rangle|\): the **inradius**, i.e. the narrowest doorway;
- \(F_{k,d}=\sum_{g}v_gv_g^*\): the **frame operator**;
- \(W_{k,d}\): the mean width / Gaussian average shadow.

*Intuition — corridor vs doorways:* mean width averages doorway widths over all directions you could walk through the hull. Inradius is the *narrowest* doorway. A long thin corridor can have large average width yet a doorway of width zero in one direction — you still can't get through. Schanuel's spanning step needs every doorway open: \(\rho>0\). Symmetrization is essential because spanning is linear (through the origin), while unsymmetrized width only sees affine spread. The quotient is essential because when \(H\ne\mathcal{M}\), the polynomial \(\lambda b-r_\lambda(a-1)\) annihilates every translate in the full space.

*Worked edge case (\(d=0\)):* \(S=\{1\}\subset\mathbb{R}\) has unsymmetrized \(W(S)=0\) (a point has no width), yet it spans \(\mathbb{R}\). Symmetrized: \(S_{\mathrm{sym}}=\{\pm1\}\), \(\rho_0=1\), \(W=2\). Mirror first, then measure — the price sees the spanning.

## Two readings of the same number: norming constant and Gaussian width

Write a polynomial \(p\in Q_d\) by its coefficient vector \(u\). Evaluating \(p\) at the translate \(g\) is the pairing \(\langle u,v_g\rangle=p(g^{-1})\). So the inradius is
\[
\rho(S)=\min_{\|p\|=1}\|p\|_S,\qquad \|p\|_S=\max_g|p(g^{-1})|,
\]
the **norming-set (Remez-type) constant** of the orbit: however cleverly a unit-size polynomial hides, it is at least \(\rho\) somewhere on the orbit. Dually, the mean width is
\[
W(S_{\mathrm{sym}})=\sqrt{2\pi}\;\mathbb{E}_G\,\|p_G\|_S
\]
for a standard Gaussian random polynomial \(p_G\) (in [E]'s normalization): **width is the average-case norming constant, \(\rho\) the worst case.** This is the intrinsic meaning of the price — no tensor placement required — and it puts Sudakov/Dudley-type bounds for Gaussian processes on polynomial classes within reach of any future width-versus-inradius comparison. The paper uses only the elementary average-at-least-minimum and trace bounds, and records the dictionary.

*Hide-and-seek version:* a polynomial that vanishes at every translate is a perfect hider — that is exactly a nonzero annihilator, i.e. a failure to span. \(\rho\) measures how badly the *best* hider still shows up; \(W\) measures how loudly a *random* polynomial shows up.

**Reverse direction, and what isotropy buys.** Averaging gives \(W\ge C_D\rho\) (with \(C_D=2\sqrt\pi\,\Gamma(\tfrac{D+1}{2})/\Gamma(\tfrac D2)=W(B_D)\ge2\)), but never the other way. For *unit-normalized* translates the hull sits inside the unit ball, so
\[
C_D\rho\le W(S_{\mathrm{sym}})\le C_D .
\]
If moreover the frame is well conditioned, \(\kappa(F/N)\le\kappa\), the trace identity \(\mathrm{Tr}\,F=N\) forces \(\lambda_{\max}(F/N)\ge1/D\), hence \(\lambda_{\min}(F/N)\ge1/(\kappa D)\) and
\[
\rho\ \ge\ \frac1{\sqrt{\kappa D}} :
\]
*isotropy implies inradius*, with the dimension \(D\) — not the number of points \(N\) — in the bound. Without isotropy nothing of this kind holds: the thin hull \(\{\pm e_1,\pm\epsilon e_2\}\) has \(\rho=\epsilon\) while \(W\to2\), so no inequality \(W\le C\rho\) can exist.

**Saturation audit.** The frame bound is sharp. For the orthonormal set \(\{\pm e_i\}\): \(F=2I_D\), \(\lambda_{\min}/N=1/D\) and \(\rho=1/\sqrt D\) (equality). For the thin hull: \(F=\mathrm{diag}(2,2\epsilon^2)\), \(\lambda_{\min}/N=\epsilon^2\), \(\rho=\epsilon\) (equality again). On the model grids below the frame bound is off by a factor of only \(1.5\)–\(1.8\).

## The solution: proved core + conditional quantitative form

**Proved (linear algebra + averaging).** \(\rho(S)>0\iff S\) spans the quotient. If some unit \(u\) annihilates all translates, \(\rho=0\); conversely a zero inradius gives a nonzero annihilator. Moreover, for the evaluation matrix \(E\) with rows \(v_g\),
\[
\rho\le\sigma_{\min}(E)\le\sqrt N\,\rho,
\]
because \(\max_j\langle u,v_j\rangle^2\le\sum_j\langle u,v_j\rangle^2\le N\max_j\langle u,v_j\rangle^2\). Hence interpolation weights are \(O(1/\rho)\), and
\[
\sqrt{\lambda_{\min}/N}\le\rho\le\sqrt{\lambda_{\min}}
\]
is a computable two-sided certificate. Averaging also gives \(\mathcal P_d\ge C_D\rho_d\), but that direction alone cannot prove spanning.

**Quantitative form (theorem under H(\(d\))).** In saturated lattice coordinates, Cauchy–Binet gives \(\det F\ge I_{k,d}^2\). Applying this to just the \(q_d\) orbit-estimate generators (not the whole truncation set) and using monotonicity of \(\rho\) under adding points gives, at fixed \(d\),
\[
\rho_{k,d}\ge k^{-o(1)}
\]
under Hypothesis H(\(d\)) on generator entry heights and index \(I_{k,d}\le k^{o(1)}\). Explicitly, \(\rho(S^0)^2\ge I^2/(q^{\,q}M^{2(q-1)})\) for the generator set \(S^0\), where \(M\) bounds the entry heights. In degree \(1\), H(1) is discharged by \(2\times2\) Cramer minors from the orbit estimate as stated in [S] §§4.1–4.2: \(\lambda\) and \(r_\lambda\) have subpower height. So degree \(1\) is unconditional **given that stated orbit estimate**; higher degrees are per fixed \(d\); \(d\)-uniformity remains open.

**What is still conjectural.** Only the remainder: the growing-\(d\) joint form \(\log\rho_{k,d}\ge-O(q_d\log k)\) (with \(q_d=\binom{d+h}{h}\), \(h=\dim H\)), which would beat \(\exp(-k^\gamma)\) in [S]'s regime, and polynomial isotropy \(\kappa(F_{k,d}/N_{k,d})\le k^{Cd}\) for literal Galois orbits (measured in model orbits; subpower isotropy fails there for \(d\ge2\)).

**What this does not claim.** It does not lower-bound \(|P(z,e^z)|\) for arbitrary \(P\). Dirichlet approximation gives height-\(\le k\) forms with \(|P|\lesssim k^{-2}\) for any fixed \(z\); any effective independence measure must still use [S]'s approximation-versus-gap step and fixed-line test. No bound for specific values such as \(e+\pi\) is claimed.

**Remez-gap corollary.** For \(p\in Q_d\) with unit coefficient vector,
\[
\max_{v\in S_{k,d}}|v(p)|\ge \rho_{k,d}.
\]
If \(p\) has integral coefficients, \(\|u\|\ge1\), so some translate has \(|p(g^{-1})|\ge\rho_{k,d}\): no nonzero integral polynomial is simultaneously smaller than \(\rho\) at all height-\(k\) translates. With the \(q\)-generator theorem, \(\rho_{k,d}\ge k^{-o(1)}\) at fixed \(d\) under H(\(d\)). Compatibility check: [S]'s \(\exp(-k^\gamma)\) gap is pointwise on the fine sheet; simultaneous smallness at orbit points beating \(k^{-o(1)}\) is not established here (Open Problem 6 in the paper). If it were, \(\rho\) would replace \(\exp(-k^\gamma)\) in that step; as matters stand the corollary is a clean orbit-side gap statement, with the limitation explicit.

**Tree remark (no CAT(0) claim).** The paper compares inradii only: equal four-star tree inradius \(1/2\) vs Euclidean square \(\sqrt2/2\); no CAT(0) width theorem is claimed and the title makes no CAT(0) claim. Uniform CAT(0) theory remains open outside this comparison.

## The bridge: spanning is evaluation–interpolation

Each translate is an algebra character:
\[
v_g(pq)=v_g(p)v_g(q).
\]
For a finite set \(S\), the following are equivalent (for character-based restrictions): \(S\) spans \(Q_{2d}^*\); evaluation \(E_{2d}(S)\) is injective on \(Q_{2d}\); multiplication
\[
M_d:Q_d\otimes Q_d\to Q_{2d}
\]
restricts to \(\langle N\rangle\), \(N=|S|\). This is the classical Toom–Cook evaluation–interpolation picture. Conditioning is controlled by \(\rho_{2d}\) with weights \(O(1/\rho_{2d})\) after clearing denominators at the height scale of §5. In one variable Winograd optimality is evaluation form; in several variables the converse can fail, so the converse is stated only for character-based restrictions. Even powers \(v^{\otimes2m}\) see only \(\{\pm v\}\): sign-blindness is the tensor shadow of symmetrization.

Numerically: \(E_2\) has rank \(10/10\); \(E_4\) has rank \(35/35\) at \(K=3\) on independent grids; the dependent subgrid fails in full coordinates (\(6/10\)) and succeeds in the quotient model (\(6/6\)) — the quotient is load-bearing.

## Spectral candidates vs width (negative evidence, not a no-go theorem)

Let \(T_S^{(m)}=\sum_g v_g^{\otimes2m}\). Conciseness detects spanning in the computations: flattening ranks are full exactly in spanning cases. But the *values* do not track width:

| Family | \(W_1\) | entropy of \(T_S^{(1)}\) (bits) | \(\log_2\|T_S^{(1)}\|^2\) |
|---|---:|---:|---:|
| independent \(s=2\) | 3.97 | 0.55 | 11.28 |
| dependent (\(h_2=2h_1\), full coords) | 3.44 | 0.97 | 6.08 |
| random \(s=2\) | 3.76 | 0.29 | 11.65 |

At \(m=2\) the same picture holds (entropies \(0.84,1.02,0.53\) bits). Hence flattening values, marginal entropies, and spectral norms are **negative evidence** — only three families and tested proxies, not spectral points of [E] — against an intrinsic width-price identity. A proof of no-go would need a scaling/additivity incompatibility argument (width Minkowski-linearity vs direct-sum additivity), not pursued here. Trivially \(F(M_d)\le N\) for every spectral point \(F\), but that does not price \(W\).

## Finite computations (model orbits, honestly labelled)

Unit-normalized rational grids (\(H=\mathcal{M}\); \(s=1,2\); \(K\le8\)): on full-rank columns \(\rho_{K,d}\) is nondecreasing to positive limits (constant in \(s=1\) columns), \(\rho/\sqrt{\lambda_{\min}/N}\in[1.5,1.8]\) at largest heights, and \(W/\rho\le32\) (max \(31.84\) at \(s=2,K=4,d=3\)). Rank-deficient truncations have \(\rho=0\) and are excluded from ratio claims.

| \(s\) | \(K\) | \(d\) | \(\rho\) (unit) | \(\sqrt{\lambda_{\min}/N}\) | \(\kappa\) |
|---|---:|---:|---:|---:|---:|
| 1 | 8 | 1 | 0.707 | 0.467 | 3.6 |
| 1 | 8 | 2 | 0.344 | 0.207 | 18.0 |
| 1 | 8 | 3 | 0.150 | 0.094 | 84.3 |
| 2 | 4 | 1 | 0.706 | 0.441 | 3.2 |
| 2 | 4 | 2 | 0.338 | 0.187 | 17.0 |
| 2 | 4 | 3 | 0.144 | 0.088 | 68.7 |

Isotropy grows polynomially: \(\kappa(F/N)\) has log-log slopes \(0.24\)–\(0.64\) (\(d=1\): \(\kappa\to3.6\); \(d=3\): \(\kappa\to84\)) — polynomial, not subpower, isotropy at \(d\ge2\) in the model. Sparse packet and quadratic-conjugate grids saturate identically (e.g. \(s=2,d=3\) packet \(\rho\) \(0.1466\) at \(K=2\) vs dense \(0.1438\) at \(K=4\)). These are model orbits in \(\mathcal{M}\), not literal \(\Gamma\)-conjugacy packets with packet masses \(1/\delta\); the \(z=(\log2,\log3)\) case is the algebraic \(s=2\) case (endpoints \(2,3\)), with no transcendental-endpoint claim.

*Worked degree-1 example.* \(s=1,d=1\): the space \(A_1\) has basis \(\{1,a,b\}\) and the normalized translates are \(v_g=(1,1/c,-h/c)\). At \(K=8\) (\(N=1305\)): \(\rho=0.7071=1/\sqrt2\) (attained at \(45^\circ\) in the \((u_1,u_2)\)-plane, because the grid contains \(c=1,h=0\), giving \((1,1,0)/\sqrt2\)), \(\lambda_{\min}/N=0.2180\), \(\kappa=3.59\).

In saturated integer coordinates the \(q\)-generator experiment captures most of full-set \(\rho\) with only \(q_d\) points (exactly at \(s=1\); \(65\)–\(85\%\) at \(s=2\); e.g. \(d=2,K=3\): \(12.61\) vs \(14.87\)), with \(\rho/\sqrt{\lambda_{\min}/N}\in[1.0,1.6]\) on generator sets. Raw integer \(\rho\) grows polynomially because denominators are cleared; the quantitative content is the ratio/certificate, not absolute growth, and no \(k^{-o(1)}\) claim is made from numerics. Normalizations are labelled throughout.

{add photo c3_examples_beige.png}
*Figure: the C3 counterexamples from the paper's table — rank does not read off argument-site width.*

## Functional analogue (proved modulo cited spanning)

In the function-field setting spanning is a theorem (Ax; Bakker–Tsimerman). For cumulative jets \(V_{\nu,d}\) along \(a=e^{ct}\), \(b_j=h_je^{ct}\), modulo scaling relations \((ec)^j\) (generic \(c\)), the paper proves a jet frame bound: \(\rho_{\nu,d}>0\) and \(\lambda_{\min}(F_{\nu,d})/N_{\nu,d}\ge c(\nu,d)>0\) via Vandermonde products
\[
(\min_c w_c)\prod|e_kc_k-e_jc_j|^2/\prod(\nu!)^2,
\]
with explicit weights \(w_c\) from the \(h\)-grid, and
\[
\kappa\lesssim (\max|ec|)^{2\nu(\nu+1)}/\prod|\text{differences}|^2
\]
times block factors. Node separations enter; the ratio-only bound \(\kappa\le(\max|ec|/\min|ec|)^{2\nu}\) is false for clustered nodes and is not claimed. The count matches Ax: \(\mathrm{trdeg}\ge\mathrm{rk}_{\mathbb{Q}}+1\) (the \(+1\) is \(\theta\), visible at \(d=0\) with \(\rho_0=1\)). Finite-\(c\) numerics are rank-deficient artifacts (each jet order a scalar multiple of order \(0\); cumulative rank \(=(\nu+1)\times\) order-\(0\) rank) and are not evidence. No arithmetic claim follows.

*One step to watch:* for each monomial block \((e,\beta)\) the jet Gram matrix is a weighted confluent Vandermonde, and the determinant bound there is a direct Cauchy–Binet computation. Passing from single blocks to the full frame uses the paper's assertion that the blocks are independent — that is the first place to look when checking the full-frame statement.

Worked Vandermonde check: degrees \(e\in\{1,2\}\), scalings \(c\in\{0.7,1.0,1.3,1.6,2.0\}\), orders \(\nu\le3\): nodes \(ec\in\{0.7,1.0,1.3,1.4,1.6,2.0,2.6,3.2,4.0\}\) give Vandermonde determinant \(0.0015\) at \(M=4\) and Gram \(\lambda_{\min}=0.014\) (\(\sqrt{\ }=0.118\)); with \(e\in\{1,2,3\}\), \(M=3\): \(\det V=0.0225\), \(\lambda_{\min}=0.144\), matching the Vandermonde-product scaling.

## What fails, and why the failures are instructive

**Argument-site prices (C3, refuted).** Price the sites \(\{0,z_1,z_2\}\) directly: \((1,2)\) has rank \(1\) but width \(2.000\); \((1,\sqrt2)\) has rank \(2\) but width \(1.414\); scaling \((1,i)\to(1/100,i/100)\) preserves rank \(2\) and shrinks width to \(0.017\). Rational rank is scale-invariant; width is positively homogeneous. No function of rank can bound width below. *The price must live on translates, not on \(z\) itself.*

**Unsymmetrized average width (C1, refuted both ways).** \(W(S)>0\) means affine dimension \(\ge1\), not linear spanning: the \(\mathbb{R}^3\) triangle \((1,0,0),(0,1,0),(1,1,0)\) has \(W=1.707>0\) yet annihilator \(e_3\) — the abstract form of [S]'s \(H\ne\mathcal{M}\) hyperplane case. Conversely \(d=0\) spans with unsymmetrized \(W(S)=0\) (symmetrized \(W=2\)). Average width confuses “spread out somewhere” with “through every doorway”.

**Alexandrov–Fenchel propagation (C4, refuted).** Width in degree \(d\) lives in a different ambient space \(V_d\) each time; AF relates bodies in *one* space. Finite counterexample: \(\{\pm e_1,\pm e_2\}\) spans degree 1, but symmetric tensors span only \(2\) of \(3\) dimensions in degree 2 (\(2\) of \(4\) in degree 3), while rotation orbits span in every degree. Cross-degree propagation is Zariski density — algebra, not convex geometry. Each degree's \(\rho_d\) must be earned separately.

**Analogy continue:**

**Mirror symmetrization.** \(S_{\mathrm{sym}}=\{\pm v_g\}\) is the cloud plus its mirror image in the origin, so the origin is the centre. School picture: photograph an object and its mirror image together, centred at the same marked origin. The \(d=0\) point \(\{1\}\) becomes the segment \([-1,1]\) — Class-12 distance between \(-1\) and \(1\) is \(2\), which is exactly \(W(S_{\mathrm{sym}})=2\) while the unsymmetrized point has width \(0\). Without mirroring, a cloud sitting entirely on one side (all \(\langle u,v_g\rangle\) equal a nonzero constant — points on a shifted line, like the line \(x=1\) in the plane, which spans \(\mathbb{R}^2\) linearly only together with the origin direction) can fool the width test.

**Rank is dimensionless, width is not.** \((1,2)\) and \((1,\sqrt2)\): rank \(1\) vs rank \(2\), but widths \(2.000\) vs \(1.414\) — in the *wrong* order. Shrink \((1,i)\) by \(100\): rank stays \(2\), width shrinks to \(0.017\). School version: weight in kg scales when you change units or size the object; rank (like a ratio of lengths, or “how many independent directions” in Class-12 vectors) does not. Any formula \(W\ge F(\mathrm{rk})\) must fail — C3 refuted by scaling alone.

**Bending a line into a parabola (degrees).** Degree \(d\) applies \(\mathrm{Sym}^d\): coordinates get multiplied together, the way \(y=x^2\) bends a straight line into a parabola (Class-12 conics). A line can span the plane in degree 1 yet its square/image span only part of degree-2 space (the Veronese counterexample: \(2\) of \(3\) dimensions). Each degree is a fresh exam — passing degree 1 does not pass degree 2. That is why propagation across \(d\) is algebraic density (Zariski), not a width inequality.

**Height = size of integers.** The flagged gap G1 is about *heights*: numerators and denominators in exact rational arithmetic (Class-12 fractions, but with huge numbers). Cramer's rule (Class-12 determinants) bounds solutions by determinant sizes. In degree \(1\) the paper discharges G1 directly: kernel entries are ratios of \(2\times2\) minors \((c'-c)/(cc')\) and \((h'c-hc')/(cc')\) with integer numerators/denominators \(\le 2K^2\) before reduction — subpower in \(k\) when \(K=k^{o(1)}\). Honest label: degree \(1\) proved modulo the orbit estimate as stated in [S] §§4.1–4.2; like a solution that says “by the determinant formula,” with constants visible.

**Mean width = average shadow.** Shine light from every direction \(u\) and average the shadow length of the hull: that average (with [E]'s normalization: a segment's mean width equals its length) is the price \(\mathcal P_d\). Inradius is the *shortest* shadow (\(\ge2\rho_d\) in the symmetrized width convention). Schanuel's spanning step lives in the shortest shadow, not the average one — the paper's whole point in one picture.

**Norming constant = the best hider.** A nonzero polynomial with unit coefficients is a hider if it stays tiny at every translate. \(\rho\) is how loud the *best* hider still is; the Gaussian width is how loud a *random* polynomial is. Spanning says there is no perfect hider (\(\rho>0\)); the quantitative theorem says the best hider cannot be quieter than \(k^{-o(1)}\) at fixed \(d\) (under H(\(d\))).

## Source status and reproducibility

[S] (OpenAI Math Release, 11 Dec 2026) reports a proof via exponential differential independence. Lean verification is reported by Sutherland (19 Dec 2026): Schanuel matching Formal Conjectures plus eight related challenges pass external-kernel checks, and a whole-collection lean4lean replay passes; a single-process Lean replay was inconclusive (out of memory) — see [Sutherland's verification files](https://math.mit.edu/~drew/schanuel/). All of this is cited as reported, not re-verified in the paper. The orbit-estimate preprint behind the \(q\)-generator bound is a repository preprint (not on arXiv as consulted); it is used only as quoted in [S] §4, and the height gap G1 is flagged.

The computational claims (frame grids, the candidate experiment, packet variants, isotropy, the \(q\)-generator experiment, and the jet Vandermonde checks) are reproducible from the companion repository that accompanies the paper (scripts and JSON outputs). Model orbits are rational/conjugate grids in \(\mathcal{M}\), not literal \(\Gamma\)-conjugacy packets.

## Scoreboard

| Claim | Status |
|---|---|
| Quotient inradius \(\rho>0\iff\) spanning; frame bound \(\rho^2\ge\lambda_{\min}/N\) | **Proved** |
| Two-sided certificate \(\sqrt{\lambda_{\min}/N}\le\rho\le\sqrt{\lambda_{\min}}\); weights \(O(1/\rho)\) | **Proved** |
| Unit-normalized: \(C_D\rho\le W\le C_D\) and \(\rho\ge1/\sqrt{\kappa D}\) under isotropy | **Proved** (trace bound) |
| Remez/Gaussian reading: \(\rho\) = worst-case norming constant, \(W=\sqrt{2\pi}\,\mathbb{E}\|p_G\|_S\) | **Dictionary** (elementary; no Sudakov/Dudley bound used) |
| Symmetrization essential (\(d=0\), hyperplane examples) | **Proved** (part of above) |
| \(q\)-generator bound \(\rho\ge k^{-o(1)}\) at fixed \(d\) | **Theorem under H(\(d\))** (degree 1 unconditional given orbit estimate) |
| Remez-gap corollary (orbit-side gap) | **Proved**; use inside [S]'s vanishing step **open** (OP6) |
| Evaluation–interpolation bridge | **Proved** (character restrictions) |
| Jet theorem (functional analogue) | **Proved modulo cited Ax spanning** (block independence asserted) |
| C1, C3, C4 naive forms | **Refuted** (explicit counterexamples) |
| Width = tested spectral proxies | **Negative evidence** (not a proved no-go) |
| Growing-\(d\) heights; polynomial isotropy; real-form uniformity; canonical price realization; literal packets; orbit-max amplification (OP6) | **Open** |

{add link https://github.com/Seer09/Research/blob/main/mathematica/Spectral%20Schanuel%20Inequality/Seer09_Spectral_Schanue_Inequality.pdf | Read the Original Paper}

