import Init

namespace AbelJacobi

-- 阅读指南：证明 Φ(F_*([γ])) = ∮γ ω，再推出 F_* 满射。
-- 这里只导入 Lean 核心库。Data 把所需的几何事实写成显式前提。
-- 本文件只用到集合、函数和等式，不验证群运算、连续性或积分的解析构造。
-- 阅读顺序：先看 formula，再看它用到的 endpoint 和 unique，最后看两个满射定理。
-- 
-- LoopE、LoopT 分别表示椭圆曲线和复环面上的带基点闭路，积分时取分段光滑代表。
-- G、H 分别表示两边的同伦类集合。C 代表复平面，Time 代表参数区间 [0,1]。
-- structure 的字段由使用者提供，其中类型为命题的字段需要提供证明。

structure Data (LoopE LoopT G H C Time : Type) where
  -- 参数终点 1。抽象类型 Time 无需支持加法或数值字面量。
  one : Time
  -- clsE 和 clsT 将具体闭路送到它的固定基点同伦类。
  clsE : LoopE → G
  clsT : LoopT → H
  -- 每个类都有代表路径。下文只用 reprT 来选择环面上的代表。
  reprE : ∀ x, ∃ g, clsE g = x
  reprT : ∀ y, ∃ a, clsT a = y
  -- image g 表示复合路径 F ∘ γ，star 表示作用于同伦类的 F_*。
  image : LoopE → LoopT
  star : G → H
  -- 两种操作的相容性：先取类再用 F_*，等于先复合 F 再取类。
  induced : ∀ g, star (clsE g) = clsT (image g)
  -- 大写 Lift 是命题。Lift a u 表示 π ∘ u = a 且 u(0) = 0，连续性也包含在预期语义中。
  Lift : LoopT → (Time → C) → Prop
  -- 小写 lift 是函数。lift a 给出一条路径，lifts 证明它满足上面的条件。
  lift : LoopT → Time → C
  lifts : ∀ a, Lift a (lift a)
  -- 固定起点后的提升唯一性。结论 u = v 是整个路径函数相等。
  unique : ∀ a u v, Lift a u → Lift a v → u = v
  -- integral g t 表示沿 γ 从参数 0 到 t 的累积积分，取值于复平面。
  integral : LoopE → Time → C
  -- 关键几何前提：累积积分从 0 出发，投影后得到 F ∘ γ。
  integralLift : ∀ g, Lift (image g) (integral g)
  -- 同伦判据。正向用于证明终点与代表选择无关，反向用于证明 Φ 单射。
  sameClass : ∀ a b, clsT a = clsT b ↔ lift a one = lift b one

  -- 每条环面闭路的提升终点都属于周期格，因而能写成某条源闭路的积分。
  -- 具体情形中，终点投影到 [0]，故属于 π⁻¹([0]) = Λ。这里将此事实列为前提。
  inLattice : ∀ a, ∃ g, integral g one = lift a one

namespace Data
-- 下文 E 和 T 缩写的是闭路类型 LoopE 和 LoopT，I 缩写 Time。d 汇集上述数据。
variable {E T G H C I : Type} (d : Data E T G H C I)

-- 取 t = 1 得到整条闭路的周期积分。
def period (g : E) := d.integral g d.one
-- 子类型 {z // P z} 的元素由值 z 和证明组成。这里 P z 表示 z 是某条闭路的周期。
-- 对 z : d.Lattice，z.val 是复数，z.property 是存在性证明。这里未证明格的离散性。
def Lattice := {z : C // ∃ g, d.period g = z}

-- 从存在性证明中选取代表路径。选择没有指定算法，因此标记为 noncomputable。
noncomputable def rep (y : H) := Classical.choose (d.reprT y)
-- choose_spec 保证选出的代表确实属于原来的类 y。
theorem rep_spec (y : H) : d.clsT (d.rep y) = y :=
  Classical.choose_spec (d.reprT y)

-- 定义 Φ：选取代表，提升到复平面，再取终点。尖括号中第二项证明终点属于 Λ。
noncomputable def phi (y : H) : d.Lattice :=
  ⟨d.lift (d.rep y) d.one, d.inLattice (d.rep y)⟩

-- 即使 rep 选出的路径与 a 不同，它们也属于同一类，因而提升终点相同。
-- .mp 取等价命题的正向推理，_ 由 Lean 根据上下文推断。
theorem endpoint (a : T) : (d.phi (d.clsT a)).val = d.lift a d.one :=
  (d.sameClass _ a).mp (d.rep_spec (d.clsT a))

-- 证明 Φ 单射。假设两个格点相同，先比较它们在复平面中的值。
theorem phi_injective (x y : H) (h : d.phi x = d.phi y) : x = y := by
  have e : d.lift (d.rep x) d.one = d.lift (d.rep y) d.one :=
    -- congrArg 将同一个函数 Subtype.val 应用于等式 h 的两边。
    congrArg Subtype.val h
  -- 用 .mpr 反向应用同伦判据，再用 .symm 反转等式、.trans 串联等式。
  -- 完整等式链为 x = clsT (rep x) = clsT (rep y) = y。
  exact (d.rep_spec x).symm.trans
    (((d.sameClass _ _).mpr e).trans (d.rep_spec y))

-- 核心公式。左侧用 .val 取出复数，使等号两边都具有类型 C。
theorem formula (g : E) : (d.phi (d.star (d.clsE g))).val = d.period g := by
  -- rw 依次改写 F_*([γ]) 和 Φ([F ∘ γ])。此时只需比较两条路径的终点。
  rw [d.induced, d.endpoint]
  -- unique 由两份提升证明得到 lift (image g) = integral g。
  -- congrArg 对两边应用函数 u ↦ u(1)。右边按定义就是 period g。
  exact congrArg (fun u : I → C => u d.one)
    (d.unique _ _ _ (d.lifts (d.image g)) (d.integralLift g))

-- 同伦的源闭路有相同的积分。因此即使换代表，周期也不变。
theorem period_well_defined (g k : E) (h : d.clsE g = d.clsE k) :
    d.period g = d.period k := by
  -- ← 指示从右向左使用公式，将两个积分改写成同伦类的函数，再用 h 改写。
  rw [← d.formula g, ← d.formula k, h]

-- 证明 Φ ∘ F_* 满射。给定任意格点 z，需要找一个源同伦类 x。
theorem composite_surjective (z : d.Lattice) :
    ∃ x, d.phi (d.star x) = z := by
  -- 拆开 z 的成员资格证明，得到路径 g 和等式 hg，即 period g = z.val。
  obtain ⟨g, hg⟩ := z.property
  -- 取 x = [g]。用传递性连接核心公式与 hg，再由 Subtype.eq 得到子类型元素相等。
  exact ⟨d.clsE g, Subtype.eq ((d.formula g).trans hg)⟩

-- 证明 F_* 满射。给定环面同伦类 y，希望构造 x 使 F_*(x) = y。
theorem star_surjective (y : H) : ∃ x, d.star x = y := by
  -- 将复合映射的满射性用于 Φ(y)，得到 x 和 hx，即 Φ(F_*(x)) = Φ(y)。
  obtain ⟨x, hx⟩ := d.composite_surjective (d.phi y)
  -- 利用 Φ 单射消去等式两边的 Φ。整个过程无需事先假定 F 是双射。
  exact ⟨x, d.phi_injective _ _ hx⟩

-- 检查定理依赖的逻辑公理。Data 中的几何前提作为参数传入，不会列在公理清单中。
#print axioms formula
#print axioms star_surjective
end Data
end AbelJacobi
