The Einstein field equations:

$$G_{\mu\nu} + \Lambda g_{\mu\nu} = \frac{8\pi G}{c^4}\,T_{\mu\nu}$$

where the Einstein tensor is

$$G_{\mu\nu} = R_{\mu\nu} - \frac{1}{2}R\,g_{\mu\nu}$$

Action (Einstein-Hilbert plus matter):

$$S = \frac{c^4}{16\pi G}\int d^4x\,\sqrt{-g}\,\left(R - 2\Lambda\right) + S_{\text{matter}}$$

$$T_{\mu\nu} = -\frac{2}{\sqrt{-g}}\frac{\delta S_{\text{matter}}}{\delta g^{\mu\nu}}$$

Geometry:

$$\Gamma^{\lambda}_{\mu\nu} = \frac{1}{2}g^{\lambda\sigma}\left(\partial_\mu g_{\sigma\nu} + \partial_\nu g_{\sigma\mu} - \partial_\sigma g_{\mu\nu}\right)$$
$$R^{\rho}{}_{\sigma\mu\nu} = \partial_\mu\Gamma^{\rho}_{\nu\sigma} - \partial_\nu\Gamma^{\rho}_{\mu\sigma} + \Gamma^{\rho}_{\mu\lambda}\Gamma^{\lambda}_{\nu\sigma} - \Gamma^{\rho}_{\nu\lambda}\Gamma^{\lambda}_{\mu\sigma}$$
$$R_{\mu\nu} = R^{\rho}{}_{\mu\rho\nu}, \qquad R = g^{\mu\nu}R_{\mu\nu}$$

Geodesic equation:

$$\frac{d^2x^\mu}{d\tau^2} + \Gamma^{\mu}_{\alpha\beta}\frac{dx^\alpha}{d\tau}\frac{dx^\beta}{d\tau} = 0$$

Bianchi identity and conservation law:

$$\nabla^\mu G_{\mu\nu} = 0 \;\;\Rightarrow\;\; \nabla^\mu T_{\mu\nu} = 0$$

Common solutions:

Schwarzschild metric:

$$ds^2 = -\left(1 - \frac{2GM}{c^2 r}\right)c^2dt^2 + \left(1 - \frac{2GM}{c^2 r}\right)^{-1}dr^2 + r^2\left(d\theta^2 + \sin^2\theta\,d\phi^2\right)$$

FLRW metric and Friedmann equations:

$$ds^2 = -c^2dt^2 + a(t)^2\left[\frac{dr^2}{1-kr^2} + r^2 d\Omega^2\right]$$
$$\left(\frac{\dot a}{a}\right)^2 = \frac{8\pi G}{3}\rho - \frac{kc^2}{a^2} + \frac{\Lambda c^2}{3}, \qquad \frac{\ddot a}{a} = -\frac{4\pi G}{3}\left(\rho + \frac{3p}{c^2}\right) + \frac{\Lambda c^2}{3}$$

Trace-reversed form (often handier in practice):

$$R_{\mu\nu} = \frac{8\pi G}{c^4}\left(T_{\mu\nu} - \frac{1}{2}T\,g_{\mu\nu}\right) + \Lambda g_{\mu\nu}$$

Conventions here are signature $(-,+,+,+)$ with the MTW sign choices. Sign conventions for the Riemann tensor and metric signature vary between textbooks, so adjust if you need to match a particular reference.