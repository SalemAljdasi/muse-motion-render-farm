"""Generate RK4 spring frames with Darkshanu physics (MIT) into benchmark-b/src/springs.json"""
import sys, os, json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.join(ROOT,'vendor/darkshanu-motion-graphics-skills/src'))
from motion_graphics_skills.physics import solve_spring_physics, compile_cubic_bezier_frames
springs={'pop':solve_spring_physics(stiffness=170,damping=15,mass=1,fps=30),
 'soft':solve_spring_physics(stiffness=110,damping=14,mass=1.2,fps=30),
 'stamp':solve_spring_physics(stiffness=260,damping=20,mass=1,fps=30),
 'bezier':compile_cubic_bezier_frames(0.22,1,0.36,1,30)}
out=os.path.join(ROOT,'benchmark-b/src/springs.json')
json.dump(springs,open(out,'w')); print('wrote',out)
