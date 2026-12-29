Real-world missions. "# id | title | summary", metadata lines, scenario text, then one `steps` question.

# tin-can | The thrifty tin can | A cannery wants to use as little steel as possible.
world: 1
lesson: optimization
objectives: Write the steel needed as a function of one variable; Find the best radius; Compare it with a real can
final: The best can is exactly as tall as it is wide. Many real cans are taller because the lids are thicker and cut from sheets with waste, because tall cans look bigger, and because they are easier to hold. The model is only as good as what it includes.
A cannery fills cylindrical cans of **432π cm³** (about 1.36 litres). Steel costs money, so the surface area should be as small as possible. The can has a bottom and a lid.

Volume: $\pi r^2h=432\pi$. Surface: $S=2\pi r^2+2\pi rh$.
Q steps 3 | Find the best can.
P expr 2 | Use the volume to write $h$ in terms of $r$.
= 432/r^2
~ Divide $\pi r^2h=432\pi$ by $\pi r^2$.
! $h=\frac{432}{r^2}$.
P expr 2 | Write $S$ as a function of $r$ alone.
= 2pi r^2+864pi/r
~ $2\pi r\cdot\frac{432}{r^2}$
! $S(r)=2\pi r^2+\frac{864\pi}r$.
P expr 2 | Find $S'(r)$.
= 4pi r-864pi/r^2
! Power rule, with $\frac1r=r^{-1}$.
% deriv(2*pi*r^2+864*pi/r, r)
P num 2 | Solve $S'(r)=0$ for $r$ in cm.
= 6
~ $r^3=216$
! $4\pi r^3=864\pi$ gives $r=6$. Since $S''(r)=4\pi+\frac{1728\pi}{r^3}>0$, it is the minimum.
% argmin(2*pi*r^2+864*pi/r, r, 1, 20)
P num 2 | What is the height in cm?
= 12
! $\frac{432}{36}=12=2r$.

# speed-camera | Two seconds before the wall | Crash engineers need the speed at one instant.
world: 1
lesson: motion
objectives: Find velocity from position; Find the speed at an instant; Interpret the acceleration
final: At the moment of impact the car still does 12 m/s, about 43 km/h. Braking one second earlier would have changed everything, because the distance needed to stop grows with the *square* of the speed.
A test car brakes in front of a barrier. Sensors record its position $s(t)=30t-3t^2$ metres, where $t$ is in seconds and $s=0$ where braking begins. The barrier stands at $s=63$ m.
Q steps 2 | Reconstruct the crash.
P expr 1 | Find the velocity $v(t)$.
= 30-6t
! $v=s'(t)$.
P num 2 | At what time does the car reach the barrier? Take the earlier solution, in seconds.
= 3
~ $30t-3t^2=63$ becomes $t^2-10t+21=0$.
! $(t-3)(t-7)=0$. The car arrives at $t=3$. The other root would be on the way back.
P num 1 | How fast is it going at that moment, in m/s?
= 12
! $v(3)=30-18$.
P num 2 | Without the barrier, how far would it have travelled before stopping, in metres?
= 75
~ When is $v=0$?
! $t=5$ and $s(5)=150-75$.
P num 1 | What is the deceleration, in m/s² (as a positive number)?
= 6
! $|s''|=6$, a constant.

# yeast | The brewer's yeast | How long until the tank is full of life?
world: 1
lesson: diff-eq
objectives: Set up the growth equation; Find the growth constant from data; Predict and judge the model
final: The model predicts 32 million cells per mL after 10 hours. Real cultures slow down before that, because sugar runs out and alcohol builds up. Exponential growth describes the early phase well and the long run badly. The logistic equation in Calculus II repairs this.
Yeast in a tank grows at a rate proportional to the number of cells: $\frac{dN}{dt}=kN$. At the start there is 1 million per mL. After 4 hours there are 4 million.
Q steps 2 | Predict the growth.
P mc 1 | Which function solves the equation?
+ $N=N_0e^{kt}$ :: Its derivative is $k$ times itself.
- $N=N_0+kt$ :: Its derivative is a constant.
- $N=N_0t^k$ :: Its derivative is $\frac kt N$.
P expr 2 | Find $k$ exactly, per hour.
= ln(4)/4 ;; ln(2)/2
~ $e^{4k}=4$
! $k=\frac{\ln4}4=\frac{\ln2}2\approx0.347$.
P num 2 | What is the doubling time, in hours?
= 2
! $\frac{\ln2}k=2$.
P num 2 | How many million cells per mL are there after 10 hours?
= 32
! Five doublings: $2^5$.
% exp(ln(4)/4*10)
P num 3 | How fast is the population growing at $t=10$, in million cells per mL per hour? Exact value.
= 16ln(2)
! $\frac{dN}{dt}=kN=\frac{\ln2}2\cdot32$.
% deriv(exp(ln(4)/4*x), x, 10)

# food-truck | The best price for a taco | A food truck balances price against customers.
world: 1
lesson: optimization
objectives: Build a demand function from data; Write profit as a function of price; Find the best price
final: Charge \$6.50 and sell 70 tacos for a profit of \$245 a day. Notice that this is neither the price with the most customers nor the price with the highest margin. At the best price, the gain from charging a little more exactly cancels the loss from fewer sales.
At \$5 a food truck sells 100 tacos a day. Every extra dollar loses 20 customers. Each taco costs \$3 to make. Let $p$ be the price.
Q steps 2 | Find the price that earns the most.
P expr 2 | Write the number sold as a function of $p$.
= 200-20p
~ It is linear with slope $-20$ and equals 100 at $p=5$.
! $100-20(p-5)$.
P expr 2 | Write the daily profit $P(p)$.
= (p-3)(200-20p)
! Margin times number sold.
P expr 2 | Find $P'(p)$.
= 260-40p
! $P=-20p^2+260p-600$.
% deriv((p-3)*(200-20p), p)
P num 1 | At which price is the profit greatest?
= 6.5
! $260-40p=0$.
% argmax((x-3)*(200-20x), x, 3, 10)
P num 1 | What is that profit in dollars?
= 245
! $3.5\cdot70$.

# leaky-tank | The leaking cone | Water level and volume change at different speeds.
world: 1
lesson: related-rates
objectives: Relate volume and depth; Remove the extra variable; Find how fast the level falls
final: The leak is steady, yet the level falls faster and faster, because the cone gets narrower towards the bottom. If you only watched the level, you would wrongly conclude that the leak was getting worse.
A conical water tank (point down) is 4 m tall with a top radius of 2 m. It leaks at a steady **0.5 m³ per hour**.
Q steps 3 | How fast does the level fall?
P expr 2 | By similar triangles, write the water's radius $r$ in terms of its depth $h$.
= h/2
! $\frac rh=\frac24$.
P expr 2 | Write the volume of water in terms of $h$ only.
= pi h^3/12
~ $V=\frac13\pi r^2h$
! $\frac13\pi\frac{h^2}4h$.
P num 3 | Find $\frac{dh}{dt}$ in m/h when $h=2$. Give the exact value, negative for falling.
= -1/(2pi)
~ $\frac{dV}{dt}=\frac{\pi h^2}4\frac{dh}{dt}$
! $-0.5=\pi\frac{dh}{dt}$.
P num 3 | And when $h=1$?
= -2/pi
! $-0.5=\frac\pi4\frac{dh}{dt}$. Four times as fast.

# wine-glass | The sculptor's vase | Find the capacity of a curved vessel.
world: 2
lesson: disks-washers
objectives: Describe the profile; Set up the disk integral; Convert to a useful unit
final: The vase holds a little under one litre, about 0.957. Because only the profile curve enters the integral, a designer can change the shape on screen and read the new capacity at once. Computer-aided design programs do exactly this.
A vase is formed by spinning the curve $x=\sqrt{4+y}$ (in cm) about the vertical axis, for heights $0\le y\le$ **21**.
Q steps 2 | How much does it hold?
P expr 2 | What is the area of the horizontal cross-section at height $y$?
= pi(4+y)
! $\pi x^2$ with $x^2=4+y$.
P num 2 | What is the inner radius at the top, in cm?
= 5
! $\sqrt{25}$.
P num 2 | Integrate from 0 to 21. Give the exact volume in cm³.
= 609pi/2
~ $\pi\left[4y+\frac{y^2}2\right]_0^{21}$
! $\pi(84+220.5)=304.5\pi$.
% int(pi*(4+x), x, 0, 21)
P num 1 | How many litres is that? (1 litre is 1000 cm³. Give three significant figures.)
= 304.5pi/1000
@ tol=0.005
! $304.5\pi\approx956.6$ cm³.

# reservoir | The city reservoir | Add up an inflow that changes by the hour.
world: 2
lesson: improper
objectives: Integrate a rate; Use an improper integral for the long run; Decide whether the dam is safe
final: However long the storm water keeps trickling in, the total never exceeds 200 thousand m³, so 250 thousand m³ of free space is enough. An improper integral turned "forever" into a definite number.
After a storm, water enters a reservoir at $r(t)=50e^{-t/4}$ thousand m³ per hour, $t$ hours after the peak. There is room for 250 thousand m³.
Q steps 3 | Will it overflow?
P expr 2 | Find the total inflow from 0 to $T$ hours, in terms of $T$.
= 200(1-e^(-T/4))
~ An antiderivative is $-200e^{-t/4}$.
! $\big[-200e^{-t/4}\big]_0^T$.
P num 2 | How much has entered after 8 hours? Exact value, in thousands of m³.
= 200(1-e^(-2))
! About 172.9.
% int(50*exp(-x/4), x, 0, 8)
P num 2 | How much will enter if we wait forever?
= 200
! $e^{-T/4}\to0$.
% int(50*exp(-x/4), x, 0, inf)
P mc 1 | Is the reservoir safe?
+ Yes, with 50 thousand m³ to spare :: $200<250$.
- No, because the inflow never stops :: An endless inflow can still have a finite total.
- It depends on how long the rain lasts :: The bound holds for every time.

# calculator-chip | Inside a calculator | Teach a chip to compute a cosine.
world: 2
lesson: taylor-error
objectives: Build a Taylor polynomial; Bound its error; Choose the cheapest one that is good enough
final: Four short terms give the cosine of any angle up to 45° correct to about 4 parts in a million, using nothing but multiplication and addition. Larger angles are first reduced to this range with identities. Real chips use refined versions of the same idea.
A chip can only add, subtract and multiply. It must compute $\cos x$ for $0\le x\le0.8$ (a little more than 45°) with an error below $0.00001$.
Q steps 3 | Design the approximation.
P expr 2 | Write the Taylor polynomial of $\cos x$ at 0 up to degree 4.
= 1-x^2/2+x^4/24
! Even powers, alternating signs.
P num 2 | The error is at most the next term. What is $\frac{x^6}{720}$ at $x=0.8$? Give at least 2 significant figures.
= 0.8^6/720
@ tol=0.00002
! About $0.000364$, which is too large.
P num 2 | Add the degree 6 term. The new bound is $\frac{x^8}{40320}$ at $x=0.8$. Compute it.
= 0.8^8/40320
@ tol=0.0000005
! About $0.0000042$. That is below $0.00001$.
P mc 1 | Which degree should the chip use?
+ 6 :: The error bound is about 4 millionths.
- 4 :: The bound is about 0.0004, too large.
- 8 :: It works too, but wastes a multiplication.

# pills | The steady dose | What happens if you take a tablet every day?
world: 2
lesson: geometric-harmonic
objectives: Model repeated doses as a series; Find the long-run level; Check it against safety limits
final: The level settles between 50 mg just before a dose and 250 mg just after one. If either limit were broken, the doctor could change the dose or the interval. This geometric series is the basis of real dosing schedules, though actual treatment also depends on the patient, so it is always set by a clinician.
A patient takes **200 mg** of a medicine once a day. In 24 hours the body removes 80% of whatever is present. The level just after a dose should stay below 300 mg, and the level just before the next dose should stay above 40 mg.
Q steps 2 | Find the long-run levels.
P num 1 | What fraction of the medicine is left after one day?
= 0.2
! $1-0.8$.
P expr 2 | Right after the $n$th dose the amount is $200\left(1+0.2+0.2^2+\dots+0.2^{n-1}\right)$. Write it without a sum.
= 250(1-0.2^n)
~ Finite geometric sum.
! $200\cdot\frac{1-0.2^n}{0.8}$.
P num 2 | What does it approach in the long run, in mg?
= 250
! $\frac{200}{1-0.2}$.
% series(200*0.2^n, n, 0, inf)
P num 2 | What is the long-run level just *before* a dose, in mg?
= 50
! $250\cdot0.2$, or $250-200$.

# well-cable | The deep well | Winch a bucket and its heavy cable.
world: 2
lesson: work-fluid
objectives: Separate the parts of the job; Integrate a changing weight; Find the power of the motor
final: A third of the energy goes into lifting the cable rather than the water. In very deep mines this effect is so strong that ropes are tapered or balanced with a counterweight.
A bucket holding **300 N** of water hangs on a 50 m cable that weighs **6 N per metre**. A motor winds it all to the top.
Q steps 2 | How much work is needed?
P num 1 | Work to lift the water alone, in joules?
= 15000
! $300\cdot50$.
P expr 2 | When $x$ metres of cable are still hanging, what force does the motor need for the *cable*?
= 6x
! Only the hanging part has to be supported.
P num 2 | Work to lift the cable, in joules?
= 7500
! $\int_0^{50}6x\,dx=3\cdot2500$.
% int(6x, x, 0, 50)
P num 1 | Total work in joules?
= 22500
! $15000+7500$.
P num 1 | The motor delivers 750 W (joules per second). How many seconds does it take?
= 30
! $\frac{22500}{750}$.

# hot-plate | The hot plate | An ant on a heated plate looks for relief.
world: 3
lesson: gradient
objectives: Compute the gradient of a temperature; Find the fastest way to cool down; Find where the temperature does not change
final: The ant should head along $\langle1,1\rangle$, straight across the lines of equal temperature. If it walks along one of those lines instead, it feels no change at all. Heat itself flows in the direction $-\nabla T$, for the same reason.
The temperature on a metal plate is $T(x,y)=100-x^2-2y^2+4x$ °C (positions in cm). An ant sits at $(4,1)$.
Q steps 2 | Guide the ant.
P num 1 | How hot is it at the ant's position, in °C?
= 98
! $100-16-2+16$.
P num 2 | Find $\nabla T$ at $(4,1)$.
= <-4,-4>
~ $\nabla T=\langle4-2x,\,-4y\rangle$
! $\langle4-8,-4\rangle$.
P mc 2 | In which direction does the ant cool down fastest?
+ $\langle1,1\rangle$ :: Opposite to the gradient, $-\nabla T=\langle4,4\rangle$.
- $\langle-1,-1\rangle$ :: That is the direction of fastest *heating*.
- $\langle1,-1\rangle$ :: That is along the level curve, where $T$ does not change at first.
P num 2 | At what rate does it cool in that direction, in °C per cm? Exact value.
= 4sqrt(2)
! $|\nabla T|$.
P num 2 | Where on the plate is it hottest? Write <x,y>.
= <2,0>
! $\nabla T=\mathbf0$.

# slingshot | The gravity well | Move a probe between two orbits.
world: 3
lesson: conservative
objectives: Verify a potential; Use path independence; Compare two routes
final: The work depends only on the starting and finishing distances, never on the route. Mission planners use this to turn complicated trajectories into simple energy bookkeeping.
In suitable units a planet pulls a probe with the force $\mathbf F=-\dfrac{12}{|\mathbf r|^3}\mathbf r$. The probe moves from $(3,0,0)$ to $(0,0,4)$ along a complicated spiral.
Q steps 3 | Find the work done by gravity.
P mc 2 | Which function is a potential, so that $\mathbf F=\nabla f$?
+ $f=\dfrac{12}{|\mathbf r|}$ :: Its gradient is $-\frac{12}{|\mathbf r|^2}\cdot\frac{\mathbf r}{|\mathbf r|}$.
- $f=-\dfrac{12}{|\mathbf r|}$ :: The sign is reversed.
- $f=\dfrac{12}{|\mathbf r|^2}$ :: Its gradient falls off like $\frac1{|\mathbf r|^3}$, not $\frac1{|\mathbf r|^2}$.
P num 1 | $f$ at the start?
= 4
! $\frac{12}3$.
P num 1 | $f$ at the end?
= 3
! $\frac{12}4$.
P num 2 | Work done by gravity along the spiral?
= -1
! $f(B)-f(A)$. Gravity resists the climb.
P num 2 | And if the probe returns to its starting point by a different route, the total work for the round trip?
= 0
! A closed path in a conservative field.

# river-flow | Water through the net | How much water passes a fish net each second?
world: 3
lesson: flux-integrals
objectives: Describe the net as a surface; Set up the flux; Evaluate it in polar coordinates
final: About 25 m³ of water pass through the net every second. The shape of the net did not matter, only its opening: this flow has divergence 0, so any net with the same rim catches the same flow.
Water flows vertically upward through a net with velocity $\mathbf F=\langle0,0,\,4-x^2-y^2\rangle$ m/s. The net has the shape $z=1-\frac{x^2+y^2}4$ above the disc $x^2+y^2\le4$ (metres).
Q steps 3 | Find the upward flux.
P mc 1 | For an upward flux through $z=g(x,y)$ the integrand is $-Pg_x-Qg_y+R$. What is it here?
+ $4-x^2-y^2$ :: $P=Q=0$, so only $R$ is left.
- $1-\frac{x^2+y^2}4$ :: That is the height of the net, not the flow.
- $\left(4-x^2-y^2\right)\sqrt{1+g_x^2+g_y^2}$ :: The stretching factor is already included in the flux formula.
P expr 2 | Write the integrand in polar coordinates, including the factor from $dA$.
= (4-r^2) r
! $dA=r\,dr\,d\theta$.
P num 2 | Evaluate the flux in m³/s, exactly.
= 8pi
! $2\pi\left[2r^2-\frac{r^4}4\right]_0^2$.
% 2*pi*int((4-r^2)*r, r, 0, 2)

# drone-path | The inspection drone | A drone spirals up a tower.
world: 3
lesson: motion-space
objectives: Find velocity and speed; Compute the length of the flight; Check the forces
final: The flight takes $6\pi\approx18.8$ s and covers about 94 m. The constant sideways acceleration of 4 m/s² is what the rotors must supply just to keep turning, on top of holding the drone up.
A drone inspects a tower along $\mathbf r(t)=\langle4\cos t,\,4\sin t,\,3t\rangle$ (metres, seconds). It makes **three** full turns.
Q steps 2 | Analyse the flight.
P num 1 | How long does the flight take, in seconds? Exact value.
= 6pi
! Three turns of $2\pi$.
P num 2 | What is the drone's speed in m/s?
= 5
! $\sqrt{16+9}$.
P num 1 | How long is its path in metres? Exact value.
= 30pi
! Constant speed times time.
P num 2 | How high does it climb, in metres? Exact value.
= 18pi
! $3\cdot6\pi$.
P num 2 | What is the size of its acceleration in m/s²?
= 4
! $\mathbf r''=\langle-4\cos t,-4\sin t,0\rangle$.

# field-lab | The shielded room | Measure a source without opening the box.
world: 3
lesson: divergence-theorem
objectives: Compute a divergence; Replace six surface integrals by one volume integral; Interpret the result
final: The flux through the walls is 108, so there must be sources inside with that total strength. Engineers use the same reasoning to locate leaks of heat, gas or radiation: measure the outflow, deduce what is produced within.
In a closed test room $0\le x\le4$, $0\le y\le2$, $0\le z\le3$, sensors describe an airflow $\mathbf F=\langle x^2,\ yz,\ -xz+z\rangle$. How much air leaves through all six walls together?
Q steps 3 | Find the total outward flux.
P expr 2 | Compute $\nabla\cdot\mathbf F$.
= x+z+1
! $2x+z+(-x+1)$.
P mc 1 | Which theorem applies?
+ Divergence theorem :: The six walls form a closed surface.
- Stokes' theorem :: There is no boundary curve.
- Green's theorem :: That is for plane regions.
P num 3 | Evaluate $\displaystyle\iiint(x+z+1)\,dV$.
= 108
~ The averages of $x$, $z$ and 1 over the room are 2, 1.5 and 1. Multiply by the volume 24.
! $24\cdot4.5$.
% int3(x+z+1, z, 0, 3, y, 0, 2, x, 0, 4)

# delivery-box | The cheapest crate | Optimise a crate with different materials.
world: 3
lesson: lagrange
objectives: Write the cost and the constraint; Solve the Lagrange equations; Report the dimensions
final: The crate should be 2 m by 2 m by 3 m and costs \$72. The strong base is expensive, so the best crate is taller than it is wide. At the optimum the money spent on the base plus lid, on the front pair and on the side pair is equal, a pattern you can prove from the Lagrange equations.
A closed crate must hold **12 m³**. The base costs \$4 per m² and the lid \$2 per m². The four sides cost \$2 per m². Let the base be $x$ by $y$ and the height $z$.
Q steps 3 | Find the cheapest crate.
P expr 2 | Write the cost of the base and lid together in terms of $x$ and $y$.
= 6x y
! $4xy+2xy$.
P expr 2 | Write the total cost.
= 6x y+4x z+4y z
! Two sides of $xz$ and two of $yz$, at \$2 each.
P mc 2 | The Lagrange equations are $6y+4z=\lambda yz$, $6x+4z=\lambda xz$, $4x+4y=\lambda xy$. What do the first two imply?
+ $x=y$ :: Multiply by $x$ and by $y$: $6xy+4xz=6xy+4yz$, so $x=y$.
- $x=z$ :: That does not follow here.
- $\lambda=0$ :: Then all the dimensions would be 0.
P num 3 | Solve for the dimensions. Write <x,y,z>.
= <2,2,3>
~ With $x=y$: comparing the first and third gives $6x=4z$.
! $z=\frac32x$ and $x^2z=12$ give $\frac32x^3=12$.
P num 1 | What is the lowest cost in dollars?
= 72
! $24+24+24$.
