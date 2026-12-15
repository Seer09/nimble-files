## Spectral Schanuel Inequality:

Everything starts with a question

After reading OpenAI's Schanuel's conjecture proof

{add link https://github.com/openai/math/blob/main/preprints/Schanuels-conjecture-December-11-2026/paper.pdf | Read OpenAI/math/history.md}

why Schanuel's conjecture can be read as a mean-width / CAT(0) inequality?
where does the reading breaks, holds, and still needs arithmetic. 

The one-sentence version

**Price the period data.** Take the numbers \((z\) and \((e^z\) together with all their
Galois translates in every degree \((d\). Form the symmetric cloud of those translates,
measure (a) its *mean width* — the average doorway width, which on a Euclidean flat
is exactly a spectral price — and (b) its *inradius at the origin* — the narrowest
doorway.


**Some analogies(not accurate):**
Imagine a hall with many doorways of different widths.
The *mean width* is the average doorway width; the *inradius* \((\rho_d\) is the
narrowest doorway. Passing through needs the narrowest doorway \((>0\) — a high average with
one blocked door (an annihilator direction \((u\) with \((\langle u,v_g\rangle=0\) for all \((g\))
still means no passage: failure to span. School version: average \((80\%\) with one failed
subject is still a fail in that subject; Schanuel needs *every* direction (every degree
\((d\), every direction \((u\)) open. Figure in §2 draws exactly this: red circle = narrowest
doorway, green bar = one doorway's width \((\ge2\rho_d\).


Then:
\[\left(\mathcal P_d = W(S_{\mathrm{sym}}) \ge C_D\rho_d \ge 2\rho_d,\qquad \rho_d>0 \iff \text{translates span}\right).\]

Schanuel's inequality \((\mathrm{trdeg}_\mathbb{Q}\mathbb{Q}(z,e^z)\ge\mathrm{rk}_\mathbb{Q}z\)
becomes: **the symmetrized period hulls have positive inradius in every degree** —
a minimum-width statement whose average shadow is the price. The average alone
does *not* work, and the paper proves why with counterexamples you can check by hand.


**Two mechanisms are in placce:**

**A — spanning ([S]).** Schanuel's conjecture says \((z\) and \((e^z\) are as
independent as the rational rank of \((z\) allows. The proof strategy in [S] §3:
write \((z_j=\int e^{sz_j}\,du/u\), adjoin the loop period \((\theta=2\pi i\), and consider
polynomials \((A_d\) of degree \((\le d\). The Galois translates of the evaluation functional
\((e_0\) span \((A_d^*\) for *every* \((d\) — because the arithmetic image is Zariski dense in
the group \((H\) cut out by the torsion relations \((\lambda b=r_\lambda(a-1)\), and a
polynomial vanishing on a dense set is zero. Spanning in degree \((d\) for all \((d\) is
the engine; a fixed-line test then excludes rational relations.

**B — width as price ([E]).** In the Euclidean theory of the asymptotic
spectrum, mean width *is* a price: on a flat, a shared label on sites \((V\) costs
exactly \((W(V)\) (Thm.~5.3). Width is an average over directions of the support function.

**The meeting question:** price the translate configuration. Does
\((\mathrm{trdeg}\ge\mathrm{rk}\) become a width inequality
\((W(\text{period hull})\ge F(\mathrm{rk})\)?

he functional (what to measure, and why symmetrize)

In degree \((d\), with \((v_g=e_0\circ\pi(g)\) the translates in \((V=A_d^*\otimes\R\)
(monomial real form; positivity of everything below is norm-independent):

- \((S=\{v_g\}\) — the raw cloud;
- \((S_{\mathrm{sym}}=\{\pm v_g\}\) — the cloud plus its mirror image through the origin;
- \((\rho_d=\min_{|u|=1}\max_g|\langle u,v_g\rangle|\) — the **inradius**: radius of the
  largest centred ball inside \((\mathrm{conv}(S_{\mathrm{sym}})\), i.e. the narrowest doorway;
- \((\mathcal P_d=W(S_{\mathrm{sym}})=\int_{S^{D-1}}\max_g|\langle u,v_g\rangle|\,d\sigma_D(u)\)
  — the **price**, with [E] normalization \((\sigma_D(S^{D-1})=C_D\ge2\).

*Intuition — corridor vs doorways:* mean width averages doorway widths over all
directions you could walk through the hull. Inradius is the *narrowest* doorway.
A long thin corridor can have large average width yet a doorway of width zero in one
direction — you still can't get through. Schanuel needs every doorway open:
\((\rho_d>0\). Symmetrization is essential because spanning is linear (through the
origin), while unsymmetrized width only sees affine spread.

*Worked edge case (\((d=0\)):* \((S=\{1\}\subset\R\) has unsymmetrized \((W(S)=0\) (a point has
no width), yet it spans \((\R\). Symmetrized: \((S_{\mathrm{sym}}=\{\pm1\}\),
\((\rho_0=1\), \((W=2\). Mirror first, then measure — the price sees the spanning.

{add photo inradius_sym_beige.png}
*Figure: symmetrized hull \((S_{\mathrm{sym}}\) (schematic). The red circle is the inradius \((\rho_d\);
every width direction is at least \((2\rho_d\), and the mean width (price) averages these widths: \((\mathcal P_d\ge C_D\rho_d\).*

## The solution: proved core + conditional quantitative form

**Proved (linear algebra + averaging).** \((\rho_d>0\iff\{v_g\}\) spans \((V\): if some unit
\((u\) annihilates all translates, \((\rho_d=0\); conversely a nonzero annihilator is
exactly failure to span. And since the support function
\((h(u)=\max_g|\langle u,v_g\rangle|\ge\rho_d\) everywhere on the sphere,
integrating against \((\sigma_D\) gives \((\mathcal P_d\ge C_D\rho_d\ge2\rho_d\).

**Conjecture (Spectral Schanuel Inequality).** \((\rho_d>0\) for all \((d\) — equivalently
\((\mathcal P_d>0\) for all \((d\) — quantitatively \((\rho_d\ge k^{-o(1)}\) in
lattice-normalized metrics (hence \((\mathcal P_d\ge C_Dk^{-o(1)}\)). Via the spanning
mechanism this is \((\mathrm{trdeg}\ge\mathrm{rk}\) in width language. The quantitative
form is a *conditional template*: [S] §4 supplies fine-sheet approximation
\((o(e^{-Ck})\), a gap \((\exp(-k^\gamma)\), and orbit index \((\le k^{o(1)}\) with
subpower-height bases; dual-basis (Cramer/minor) bounds convert these to
\((\rho_d\ge k^{-o(1)}\). The one flagged gap **G1**: translate-entry height bounds
inside [19] (Thm.~6.1) (that preprint is not on arXiv; internal minors proof done).
No unconditional numeric \((\rho_d\) bound is claimed — honestly labelled.

**CAT(0) remark.** Inside a flat the inequality is Euclidean averaging. For general
CAT(0) placements, companion P2's quadrilateral stability
(\((|AB^2-CD^2|\le6L\sqrt Q\)) controls the deficits entering hull width estimates —
stability backdrop, not a stronger claimed theorem. Promoting the flat comparison
to uniform CAT(0) width theory is open problem O5.

What fails, and why the failures are instructive

**Argument-site prices (C3, refuted).** Price the sites \((\{0,z_1,z_2\}\) directly:
\(((1,2)\) has rank 1 but width \((2.000\); \(((1,\sqrt{2})\) has rank 2 but width \((1.414\);
scaling \(((1,i)\to(\frac{1}{100},i/100)\) preserves rank 2 and shrinks width to \((0.017\).
Rational rank is scale-invariant; width is positively homogeneous. No function of
rank can bound width below. *The price must live on translates, not on \((z\) itself.*

{add photo c3_examples_beige.png}
*Figure: the C3 counterexamples from the paper's table — rank does not read off argument-site width.*

**Unsymmetrized average width (C1, refuted both ways).** \((W(S)>0\) means affine
dimension \((\ge1\), not linear spanning: the \((\R^3\) triangle
\(((1,0,0),(0,1,0),(1,1,0)\) has \((W=1.707>0\) yet annihilator \((e_3\) — the abstract form
of [S]'s \((H\ne\mathcal M\) hyperplane case. Conversely \((d=0\) spans with \((W(S)=0\).
Average width confuses "spread out somewhere" with "through every doorway".

**Alexandrov–Fenchel propagation (C4, refuted).** Width in degree \((d\) lives in a
different ambient space \((V_d\) each time; AF relates bodies in *one* space.
Finite counterexample: \((\{\pm e_1,\pm e_2\}\) spans degree 1, but symmetric tensors
span only \((2\) of \((3\) dimensions in degree 2 (\((2\) of \((4\) in degree 3), while rotation
orbits span in every degree. Cross-degree propagation is Zariski density — algebra,
not convex geometry. Each degree's \((\rho_d\) must be earned separately.

**Analogy Continue:**

**Mirror symmetrization:** \((S_{\mathrm{sym}}=\{\pm v_g\}\) is the cloud plus its mirror
image in the origin, so the origin is the centre. School picture: photograph an object and
its mirror image together, centred at the same marked origin. The \((d=0\) point \((\{1\}\) becomes
the segment \(([-1,1]\) — Class-12 distance between \((-1\) and \((1\) is \((2\), which is exactly
\((W(S_{\mathrm{sym}})=2\) while the unsymmetrized point has width \((0\). Without mirroring, a
cloud sitting entirely on one side (all \((\langle u,v_g\rangle\) equal a nonzero constant —
points on a shifted line, like the line \((x=1\) in the plane, which spans \((\R^2\) linearly
only together with the origin direction) can fool the width test.

Rank is dimensionless, width is not.** \(((1,2)\) and \(((1,\sqrt{2})\) (figure, §4):
rank \((1\) vs rank \((2\), but widths \((2.000\) vs \((1.414\) — in the *wrong* order. Shrink
\(((1,i)\) by \((100\): rank stays \((2\), width shrinks to \((0.017\). School version: weight in kg
scales when you change units or size the object; rank (like a ratio of lengths, or
"how many independent directions" in Class-12 vectors) does not. Any formula
\((W\ge F(\mathrm{rk})\) must fail — C3 refuted by scaling alone.

**Bending a line into a parabola (degrees):** Degree \((d\) applies \((\mathrm{Sym}^d\):
coordinates get multiplied together, the way \((y=x^2\) bends a straight line into a parabola
(Class-12 conics). A line can span the plane in degree 1 yet its square/image span only
part of degree-2 space (the Veronese counterexample: \((2\) of \((3\) dimensions). Each degree
is a fresh exam — passing degree 1 does not pass degree 2. That is why propagation across
\((d\) is algebraic density (Zariski), not a width inequality.

**Height = size of integers:** The flagged gap G1 is about *heights*: numerators and
denominators in exact rational arithmetic (Class-12 fractions, but with huge numbers).
Cramer's rule (Class-12 determinants) bounds solutions by determinant sizes; the paper
needs those bounds for translate entries inside [19] (Thm.~6.1), which is not in print.
Honest label: template proved modulo that one height input — like a solution that says
"by the determinant formula (details to verify)".

**Mean width = average shadow:** Shine light from every direction \((u\) and average the
shadow length of the hull: that average (with [E]'s normalization: a segment's mean width
equals its length) is the price \((\mathcal P_d\). Inradius is the *shortest* shadow
(\((\ge2\rho_d\) in the symmetrized width convention). Schanuel lives in the shortest
shadow, not the average one — the paper's whole point in one picture.

{add link https://github.com/Seer09/Research/blob/main/mathematica/Spectral%20Schanuel%20Inequality/Seer09_Spectral_Schanue_Inequality.pdf | Read the Original}
