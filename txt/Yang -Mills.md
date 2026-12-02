# Yang-Mills Gauge Theory:



OpenAI solved UV version



{add GIF y1}

It has two parts UV version and IR crazy version.
Yang–Mills gauge theory is a non-abelian quantum gauge theory—first formulated by Chen Ning Yang and Robert Mills—that describes fundamental forces using non-commuting symmetry groups and forms the backbone of the Standard Model of particle physics.



Core Concepts



• Non-Abelian Gauge Symmetry: Unlike electromagnetism, which uses the abelian group U(1) where operations commute, Yang–Mills theory uses non-abelian Lie groups such as SU(2) or SU(3) where the order of transformations matters.

• Self-Interacting Force Carriers: Because the symmetry group is non-abelian, the field equations are nonlinear and gauge bosons interact with each other. Gluons, for example, carry color charge and interact directly with other gluons, whereas photons do not carry electric charge.

• Standard Model Role: It underpins the SU(2) × U(1) electroweak force (alongside the Higgs mechanism) and the SU(3) strong nuclear force in quantum chromodynamics (QCD).

• Asymptotic Freedom and Confinement: In strong-force Yang–Mills theories, interactions weaken at very high energies (asymptotic freedom) and grow strongly at low energies, trapping quarks inside hadrons (confinement).

The QCD Lagrangian density:



$$\\mathcal{L}\_{\\text{QCD}} = \\sum\_{f}\\bar{\\psi}\_f\\left(i\\gamma^\\mu D\_\\mu - m\_f\\right)\\psi\_f \\;-\\; \\frac{1}{4}G^a\_{\\mu\\nu}G^{a\\,\\mu\\nu}$$



with the covariant derivative and gluon field strength tensor:



$$D\_\\mu = \\partial\_\\mu - i g\_s\\, T^a A^a\_\\mu$$

$$G^a\_{\\mu\\nu} = \\partial\_\\mu A^a\_\\nu - \\partial\_\\nu A^a\_\\mu + g\_s f^{abc} A^b\_\\mu A^c\_\\nu$$



Here:



$\\psi\_f$ is the quark field of flavor $f$ (with color index suppressed), with mass $m\_f$

$A^a\_\\mu$ are the gluon fields ($a = 1,\\dots,8$)

$T^a = \\lambda^a/2$ are the $SU(3)$ generators in the fundamental representation, with $\[T^a, T^b] = i f^{abc} T^c$

$g\_s$ is the strong coupling, $\\alpha\_s = g\_s^2/4\\pi$



Optionally, the $\\theta$-term (the strong CP term):



$$\\mathcal{L}\_\\theta = \\theta\\,\\frac{g\_s^2}{32\\pi^2}\\, G^a\_{\\mu\\nu}\\tilde{G}^{a\\,\\mu\\nu}, \\qquad \\tilde{G}^{a\\,\\mu\\nu} = \\tfrac{1}{2}\\epsilon^{\\mu\\nu\\rho\\sigma}G^a\_{\\rho\\sigma}$$



For lattice work, the Euclidean Wilson action is:



$$S\_W = \\beta \\sum\_{p}\\left(1 - \\frac{1}{N}\\,\\mathrm{Re}\\,\\mathrm{Tr}\\,U\_p\\right), \\qquad \\beta = \\frac{2N}{g^2}$$

{https://www.claymath.org/wp-content/uploads/2022/06/yangmills.pdf}



The Mass Gap Problem



A central open question in mathematical physics is proving the Yang–Mills existence and mass gap problem. Even though classical Yang–Mills waves travel at the speed of light and fundamental gluons appear massless in the Lagrangian, quantum excitations in four-dimensional spacetime are expected to require a minimum positive energy (a "mass gap") and produce massive bound states rather than isolated massless force carriers.

