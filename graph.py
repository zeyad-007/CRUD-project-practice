import matplotlib.pyplot as plt
import numpy as np

# Data from table
V = np.array([6.0, 7.5, 9.0, 12.0])
I = np.array([0.12, 0.16, 0.21, 0.28])
R = np.array([50.0, 46.875, 42.857, 42.857])

# Best-fit line through origin (V = R_fit * I)
R_fit = np.sum(I * V) / np.sum(I**2)
I_line = np.linspace(0, 0.30, 100)
V_line = R_fit * I_line

plt.figure(figsize=(8, 5), dpi=150)

# Plot experimental points and best-fit line
plt.scatter(I, V, color='#800020', s=70, zorder=5, label='Experimental Data')
plt.plot(I_line, V_line, color='#333333', linestyle='--', linewidth=1.8, 
         label=f'Best Fit through Origin (R ≈ {R_fit:.2f} Ω)')

# Annotate each point
for i_val, v_val in zip(I, V):
    plt.annotate(f'({i_val} A, {v_val} V)', (i_val, v_val),
                 textcoords="offset points", xytext=(8, -5), fontsize=9)

plt.title("Ohm's Law: Voltage (V) vs. Current (I)", fontsize=13, fontweight='bold')
plt.xlabel("Current, I (Amps)", fontsize=11)
plt.ylabel("Voltage, V (Volts)", fontsize=11)
plt.xlim(0, 0.32)
plt.ylim(0, 13.5)
plt.grid(True, linestyle=':', alpha=0.7)
plt.legend()
plt.tight_layout()
plt.show()