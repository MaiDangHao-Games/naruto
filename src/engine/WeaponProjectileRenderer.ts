/**
 * Naruto Signature Weapon & Basic Attack Projectile Renderer (60Hz Canvas 2D).
 * Replaces generic circle projectiles with crisp, iconic Naruto weapons & jutsu
 * tailored to every playable hero, enemy, and Akatsuki boss!
 */

export type WeaponProjectileType =
  | 'kunai_lightning' // Kakashi: Kunai bọc Lôi Độn
  | 'asuma_blade'     // Shikamaru: Dao Chakra Asuma / Bóng Tối
  | 'kunai_paperbomb' // Sakura: Kunai Bùa Nổ + cánh hoa Anh Đào
  | 'fuma_shuriken'   // Tenten: Phi tiêu Fuma Shuriken 4 cánh khổng lồ
  | 'senbon_twin'     // Ino: Song Châm Senbon Tâm Thuật
  | 'wind_scythe'     // Temari: Lưỡi Hái Cuồng Phong (Quạt 3 Mặt Trăng)
  | 'vacuum_palm'     // Hinata / Neji: Bát Quái Không Chưởng
  | 'ink_bird'        // Sai: Chim Mực Thủy Mặc
  | 'wood_javelin'    // Yamato / Hashirama: Thương Mộc Độn
  | 'sage_fireball'   // Jiraiya: Cầu Lửa Tiên Nhân
  | 'medical_seal'    // Tsunade: Chưởng Lực Bách Hào Ngọc Lục Bảo
  | 'crow_shuriken'   // Itachi: Shuriken Hỏa Độn + Lông Quạ Đen
  | 'yasaka_magatama' // Madara: Bát Xích Quỳnh Câu Ngọc (Susanoo Magatama)
  | 'rasengan_mini'   // Naruto: Tiểu Rasengan Xoáy
  | 'kusanagi_sword'  // Sasuke: Kiếm Kusanagi Lôi Độn
  | 'kunai_raijin'    // Minato: Kunai Phi Lôi Thần 3 Nhánh Vàng
  | 'sand_spear'      // Gaara: Thương Cát Sa Mạc
  | 'lotus_wave'      // Rock Lee: Xung Kích Bát Môn
  | 'butterfly_fist'  // Choji: Đấm Bội Hóa Cánh Bướm
  | 'fang_drill'      // Kiba: Xoáy Nha Thông Nha
  | 'clay_bird'       // Deidara: Chim Đất Sét Nổ
  | 'black_rod'       // Pain / Obito: Thanh Hắc Bổng Rinnegan
  | 'snake_strike'    // Orochimaru: Bạch Xà Kiếm Kusanagi
  | 'water_shark'     // Zabuza / Kisame: Thủy Độn Đạn / Đao Sương Mù
  | 'ninja_shuriken'; // Default Enemy: Phi tiêu Shuriken 4 cánh

export interface WeaponProjectileRenderData {
  x: number;
  y: number;
  angle: number;
  age: number;
  color: string;
  weapon: WeaponProjectileType;
  radius: number;
}

export interface MeleeWeaponStrikeData {
  x: number;
  y: number;
  angle: number;
  color: string;
  life: number;
  maxLife: number;
  weapon: WeaponProjectileType;
  flipX: boolean;
}

export function getHeroWeaponType(sprite: string): WeaponProjectileType {
  switch (sprite) {
    case 'naruto':
      return 'rasengan_mini';
    case 'sasuke':
      return 'kusanagi_sword';
    case 'kakashi':
      return 'kunai_lightning';
    case 'shikamaru':
      return 'asuma_blade';
    case 'sakura':
      return 'kunai_paperbomb';
    case 'rocklee':
      return 'lotus_wave';
    case 'choji':
      return 'butterfly_fist';
    case 'kiba':
      return 'fang_drill';
    case 'tenten':
      return 'fuma_shuriken';
    case 'ino':
      return 'senbon_twin';
    case 'gaara':
      return 'sand_spear';
    case 'neji':
      return 'vacuum_palm';
    case 'temari':
      return 'wind_scythe';
    case 'hinata':
      return 'vacuum_palm';
    case 'sai':
      return 'ink_bird';
    case 'yamato':
    case 'hashirama':
      return 'wood_javelin';
    case 'minato':
      return 'kunai_raijin';
    case 'jiraiya':
      return 'sage_fireball';
    case 'tsunade':
      return 'medical_seal';
    case 'itachi':
      return 'crow_shuriken';
    case 'madara':
      return 'yasaka_magatama';
    case 'deidara':
      return 'clay_bird';
    case 'pain':
    case 'obito':
      return 'black_rod';
    case 'orochimaru':
      return 'snake_strike';
    case 'zabuza':
    case 'kisame':
      return 'water_shark';
    default:
      return 'ninja_shuriken';
  }
}

/** Draw a sleek motion trail behind a flying weapon */
function drawTrail(ctx: CanvasRenderingContext2D, length: number, width: number, color: string): void {
  const grad = ctx.createLinearGradient(-length, 0, 4, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.55, `${color}66`);
  grad.addColorStop(1, color);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(2, -width * 0.5);
  ctx.lineTo(-length, 0);
  ctx.lineTo(2, width * 0.5);
  ctx.closePath();
  ctx.fill();
}

/** Draw a classic steel Kunai centered at (0,0) pointing right (+X) */
function drawKunaiBody(
  ctx: CanvasRenderingContext2D,
  scale = 1,
  bladeColor = '#E2E8F0',
  hiltColor = '#334155',
): void {
  ctx.save();
  ctx.scale(scale, scale);

  // Pommel ring
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-16, 0, 3.6, 0, Math.PI * 2);
  ctx.stroke();

  // Wrapped handle
  ctx.fillStyle = hiltColor;
  ctx.fillRect(-12, -2, 8, 4);
  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.lineTo(-8, 2);
  ctx.moveTo(-7, -2);
  ctx.lineTo(-5, 2);
  ctx.stroke();

  // Diamond steel blade
  ctx.fillStyle = bladeColor;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(2, -5.5);
  ctx.lineTo(-4, -2.5);
  ctx.lineTo(-4, 2.5);
  ctx.lineTo(2, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Metallic center ridge
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(14, 0);
  ctx.stroke();

  ctx.restore();
}

/** Draw a 4-point spinning Shuriken */
function drawShuriken(
  ctx: CanvasRenderingContext2D,
  outerR: number,
  innerR: number,
  fill: string,
  edge: string,
): void {
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a1 = (i * Math.PI) / 2;
    const a2 = a1 + Math.PI / 4;
    const x1 = Math.cos(a1) * outerR;
    const y1 = Math.sin(a1) * outerR;
    const x2 = Math.cos(a2) * innerR;
    const y2 = Math.sin(a2) * innerR;
    if (i === 0) ctx.moveTo(x1, y1);
    else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center hole
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/**
 * Render a flying Naruto signature weapon projectile!
 */
export function renderWeaponProjectile(
  ctx: CanvasRenderingContext2D,
  p: WeaponProjectileRenderData,
): void {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);

  const t = p.age;

  switch (p.weapon) {
    case 'kunai_lightning': {
      // Kakashi: Steel Kunai crackled with blue Raikiri lightning
      drawTrail(ctx, 34, 8, '#38BDF8');
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 12;
      drawKunaiBody(ctx, 1.15, '#E0F2FE', '#1E3A8A');
      // Crackling lightning arc around blade
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-12, Math.sin(t * 45) * 4);
      ctx.lineTo(-2, -6 + Math.cos(t * 50) * 3);
      ctx.lineTo(7, 5 + Math.sin(t * 55) * 3);
      ctx.lineTo(17, 0);
      ctx.stroke();
      break;
    }

    case 'asuma_blade': {
      // Shikamaru: Asuma's curved Chakra Trench Knife with dark shadow aura
      drawTrail(ctx, 36, 10, '#8B5CF6');
      ctx.shadowColor = '#A855F7';
      ctx.shadowBlur = 12;
      // Brass knuckle grip
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(-7, 2, 6, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Curved chakra blade
      ctx.fillStyle = '#E9D5FF';
      ctx.strokeStyle = '#4C1D95';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-2, -4);
      ctx.quadraticCurveTo(10, -7, 20, -1);
      ctx.quadraticCurveTo(10, 4, -2, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'kunai_paperbomb': {
      // Sakura: Kunai with fluttering Explosive Paper Bomb Tag + pink sakura petal!
      drawTrail(ctx, 30, 8, '#F472B6');
      // Fluttering paper bomb tag behind hilt
      ctx.save();
      ctx.translate(-14, 0);
      ctx.rotate(Math.sin(t * 28) * 0.25);
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-13, -4, 13, 8);
      ctx.strokeRect(-13, -4, 13, 8);
      // Red seal mark on tag
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-9, -2, 5, 4);
      ctx.restore();

      ctx.shadowColor = '#F472B6';
      ctx.shadowBlur = 10;
      drawKunaiBody(ctx, 1.1, '#F8FAFC', '#BE185D');
      // Floating Sakura petal
      ctx.fillStyle = '#F9A8D4';
      ctx.beginPath();
      ctx.ellipse(-6, -8 + Math.sin(t * 20) * 3, 4, 2.2, 0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'fuma_shuriken': {
      // Tenten: Giant spinning 4-blade Fuma Shuriken!
      drawTrail(ctx, 38, 12, '#FB7185');
      ctx.shadowColor = '#F43F5E';
      ctx.shadowBlur = 12;
      ctx.rotate(t * 22);
      drawShuriken(ctx, 17, 5, '#E2E8F0', '#0F172A');
      // Crimson inner highlight ring
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'senbon_twin': {
      // Ino: Twin glowing purple Mind-Chakra Senbon needles + flower petal
      drawTrail(ctx, 34, 9, '#C084FC');
      ctx.shadowColor = '#C084FC';
      ctx.shadowBlur = 10;
      for (const offset of [-4.5, 4.5]) {
        ctx.strokeStyle = '#F3E8FF';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-14, offset);
        ctx.lineTo(15, offset);
        ctx.stroke();
        // Sharp silver tip
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(18, offset);
        ctx.lineTo(12, offset - 2);
        ctx.lineTo(12, offset + 2);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'wind_scythe': {
      // Temari: Giant glowing Teal Wind Scythe Crescent from her fan!
      drawTrail(ctx, 40, 18, '#2DD4BF');
      ctx.shadowColor = '#14B8A6';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(153, 246, 228, 0.9)';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-4, 0, 17, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.quadraticCurveTo(4, 0, -4 + Math.cos(-Math.PI * 0.45) * 17, Math.sin(-Math.PI * 0.45) * 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'vacuum_palm': {
      // Hinata / Neji: Eight Trigrams Vacuum Palm (Glowing Cyan/Lavender Chakra Palm Wave)
      drawTrail(ctx, 34, 14, '#818CF8');
      ctx.shadowColor = '#6366F1';
      ctx.shadowBlur = 14;
      for (let i = 0; i < 2; i++) {
        ctx.strokeStyle = i === 0 ? '#E0E7FF' : '#818CF8';
        ctx.lineWidth = i === 0 ? 3.5 : 2.2;
        ctx.beginPath();
        ctx.arc(-i * 7, 0, 12 - i * 2, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
      }
      // Twin chakra orb core
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(4, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'ink_bird': {
      // Sai: Super Beast Scroll Sumi-e Ink Bird!
      drawTrail(ctx, 34, 10, '#475569');
      const flap = Math.sin(t * 28) * 6;
      ctx.shadowColor = '#1E293B';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 1.5;
      // Bird body & wings
      ctx.beginPath();
      ctx.moveTo(16, 0); // beak
      ctx.lineTo(3, -4);
      ctx.lineTo(-6, -13 + flap); // upper wing
      ctx.lineTo(-4, -2);
      ctx.lineTo(-14, 0); // tail
      ctx.lineTo(-4, 2);
      ctx.lineTo(-6, 13 - flap); // lower wing
      ctx.lineTo(3, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'wood_javelin': {
      // Yamato / Hashirama: Wood Style Javelin Spear with sprouting leaf
      drawTrail(ctx, 34, 9, '#22C55E');
      ctx.shadowColor = '#16A34A';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(19, 0);
      ctx.lineTo(-14, -4);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-14, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Sprouting green chakra leaf
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(-2, -5, 5, 2.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sage_fireball': {
      // Jiraiya: Blazing Sage Fireball with dynamic flickering flame tail!
      drawTrail(ctx, 42, 16, '#F97316');
      ctx.shadowColor = '#EA580C';
      ctx.shadowBlur = 16;
      // Outer flame teardrop
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.quadraticCurveTo(4, -12, -16, Math.sin(t * 35) * 4);
      ctx.quadraticCurveTo(4, 12, 14, 0);
      ctx.fill();
      // Mid yellow fire
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(3, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      // White hot core
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(5, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'medical_seal': {
      // Tsunade: Emerald Byakugou Diamond Seal + Healing Chakra Crescent
      drawTrail(ctx, 34, 12, '#10B981');
      ctx.shadowColor = '#34D399';
      ctx.shadowBlur = 14;
      // Emerald chakra diamond
      ctx.fillStyle = '#34D399';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(0, -9);
      ctx.lineTo(-12, 0);
      ctx.lineTo(0, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner Byakugou violet diamond mark
      ctx.fillStyle = '#7C3AED';
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(0, -4);
      ctx.lineTo(-5, 0);
      ctx.lineTo(0, 4);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'crow_shuriken': {
      // Itachi: Spinning Crimson Sharingan Shuriken + Black Crow Feathers!
      drawTrail(ctx, 38, 12, '#DC2626');
      ctx.shadowColor = '#EF4444';
      ctx.shadowBlur = 14;
      // Floating crow feathers
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(-12, -7 + Math.sin(t * 25) * 3, 5, 2, -0.4, 0, Math.PI * 2);
      ctx.ellipse(-10, 8 + Math.cos(t * 25) * 3, 5, 2, 0.4, 0, Math.PI * 2);
      ctx.fill();
      // Spinning Uchiha shuriken
      ctx.rotate(t * 24);
      drawShuriken(ctx, 14, 4.5, '#1E293B', '#EF4444');
      // Red Sharingan core
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'yasaka_magatama': {
      // Madara: Spinning Susanoo Yasaka Magatama (Blue-Indigo Comma Bead of Flame)!
      drawTrail(ctx, 42, 16, '#3B82F6');
      ctx.shadowColor = '#60A5FA';
      ctx.shadowBlur = 16;
      ctx.rotate(t * 18);
      // Glowing Magatama comma shape
      ctx.fillStyle = '#3B82F6';
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(3, 0, 9, -Math.PI * 0.5, Math.PI * 0.85);
      ctx.quadraticCurveTo(-12, 8, -11, -6);
      ctx.quadraticCurveTo(-4, -10, 3, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(3, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'kunai_raijin': {
      // Minato: Iconic 3-Pronged Flying Raijin Yellow Kunai!
      drawTrail(ctx, 42, 10, '#FACC15');
      ctx.shadowColor = '#FDE047';
      ctx.shadowBlur = 14;
      // Yellow seal handle
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-14, -2.5, 10, 5);
      // 3-pronged blade
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#CA8A04';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(18, 0); // center tip
      ctx.lineTo(4, -4);
      ctx.lineTo(8, -10); // top prong
      ctx.lineTo(-4, -3);
      ctx.lineTo(-4, 3);
      ctx.lineTo(8, 10); // bottom prong
      ctx.lineTo(4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'clay_bird': {
      // Deidara: White Explosive Clay Bird!
      drawTrail(ctx, 32, 10, '#F59E0B');
      const flap = Math.sin(t * 24) * 5;
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(2, -4);
      ctx.lineTo(-5, -12 + flap);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-5, 12 - flap);
      ctx.lineTo(2, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'black_rod': {
      // Pain / Obito: Rinnegan Black Chakra Receiver Rod!
      drawTrail(ctx, 38, 8, '#A855F7');
      ctx.shadowColor = '#9333EA';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(19, 0);
      ctx.lineTo(-16, -2.5);
      ctx.lineTo(-16, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'snake_strike': {
      // Orochimaru: Venomous White Snake lunging with purple aura
      drawTrail(ctx, 36, 10, '#9333EA');
      ctx.shadowColor = '#A855F7';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16, Math.sin(t * 30) * 5);
      ctx.quadraticCurveTo(-4, -Math.sin(t * 30) * 6, 12, 0);
      ctx.stroke();
      // Glowing yellow snake eyes
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(10, -2, 1.8, 0, Math.PI * 2);
      ctx.arc(10, 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'water_shark': {
      // Zabuza / Kisame: Water Style Shark Missile
      drawTrail(ctx, 38, 12, '#0EA5E9');
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(17, 0);
      ctx.quadraticCurveTo(4, -9, -12, -3);
      ctx.lineTo(-16, -8);
      ctx.lineTo(-12, 0);
      ctx.lineTo(-16, 8);
      ctx.lineTo(-12, 3);
      ctx.quadraticCurveTo(4, 9, 17, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'rasengan_mini': {
      // Naruto: Spinning Mini Rasengan
      drawTrail(ctx, 34, 12, '#38BDF8');
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 14;
      ctx.rotate(t * 25);
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 1.3);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'kusanagi_sword':
    case 'sand_spear':
    case 'lotus_wave':
    case 'butterfly_fist':
    case 'fang_drill':
    case 'ninja_shuriken':
    default: {
      // Classic spinning 4-point Ninja Shuriken!
      drawTrail(ctx, 28, 8, p.color);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.rotate(t * 20);
      drawShuriken(ctx, Math.max(11, p.radius * 1.5), 4, '#CBD5E1', '#0F172A');
      break;
    }
  }

  ctx.restore();
}

/**
 * Render signature Naruto melee weapon swing/impact for front-row heroes!
 */
export function renderMeleeWeaponStrike(
  ctx: CanvasRenderingContext2D,
  s: MeleeWeaponStrikeData,
): void {
  const progress = 1 - s.life / s.maxLife;
  const alpha = Math.max(0, 1 - progress);

  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(s.flipX ? -1 : 1, 1);
  ctx.globalAlpha = alpha;

  switch (s.weapon) {
    case 'kusanagi_sword': {
      // Sasuke: Kusanagi Sword diagonal lightning cleave!
      ctx.rotate(-0.8 + progress * 1.5);
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 14;
      // Steel blade
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(28, -3);
      ctx.lineTo(34, 0);
      ctx.lineTo(28, 3);
      ctx.lineTo(-26, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Black hilt
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-38, -2.5, 13, 5);
      // Blue Chidori spark along blade
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, -4);
      ctx.lineTo(0, 5);
      ctx.lineTo(16, -5);
      ctx.lineTo(30, 0);
      ctx.stroke();
      break;
    }

    case 'kunai_raijin': {
      // Minato: Flash of 3-Pronged Flying Raijin Kunai + golden lightning!
      ctx.rotate(-0.5 + progress * 1.1);
      ctx.shadowColor = '#FACC15';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-20, -3, 12, 6);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#CA8A04';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(5, -5);
      ctx.lineTo(10, -12);
      ctx.lineTo(-8, -3);
      ctx.lineTo(-8, 3);
      ctx.lineTo(10, 12);
      ctx.lineTo(5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'rasengan_mini': {
      // Naruto: Swirling Mini Rasengan impact orb!
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 18;
      const r = 12 + progress * 14;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(progress * 12);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sand_spear': {
      // Gaara: Piercing Desert Sand Spear!
      ctx.translate(-12 + progress * 22, 0);
      ctx.shadowColor = '#D97706';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(-16, -9);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-16, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'wood_javelin': {
      // Hashirama: Wood Style Blade Cleave!
      ctx.rotate(-0.7 + progress * 1.3);
      ctx.shadowColor = '#22C55E';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(-22, -6);
      ctx.lineTo(-16, 0);
      ctx.lineTo(-22, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'lotus_wave': {
      // Rock Lee: Emerald Eight Gates Crescent Kick Wave!
      ctx.shadowColor = '#22C55E';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 6 * alpha;
      ctx.beginPath();
      ctx.arc(-6, 0, 16 + progress * 14, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.stroke();
      break;
    }

    case 'fang_drill': {
      // Kiba: Spinning Red-White Fang Over Fang Drill!
      ctx.translate(-10 + progress * 20, 0);
      ctx.shadowColor = '#EF4444';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(254, 202, 202, 0.85)';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(-18, -11);
      ctx.lineTo(-18, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    default: {
      // Classic glowing ninja slash arc
      ctx.rotate(s.angle);
      ctx.strokeStyle = '#FFFFFF';
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4.5 * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, 18 + progress * 12, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}
