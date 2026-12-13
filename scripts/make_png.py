import zlib
import struct
import math

def make_png(width, height, filename):
    # Generates a PNG with RGBA pixels
    raw_data = bytearray()
    
    cx, cy = width / 2.0, height / 2.0
    r_max = width / 2.0

    for y in range(height):
        raw_data.append(0) # Filter type 0 (None)
        ny = (y - cy) / cy # -1.0 to 1.0
        for x in range(width):
            nx = (x - cx) / cx
            dist = math.sqrt(nx*nx + ny*ny)
            
            # Default background gradient (deep teal to cyan/emerald)
            # Teal #0369a1 (3, 105, 161) -> Emerald #059669 (5, 150, 105)
            factor = (x + y) / (width + height)
            r = int(3 + factor * (16 - 3))
            g = int(105 + factor * (185 - 105))
            b = int(161 + factor * (129 - 161))
            a = 255
            
            # Central circular emblem
            if dist < 0.85:
                # Inside badge
                # Battery outline (right side)
                if 0.05 < nx < 0.65 and -0.65 < ny < 0.45:
                    # Inside battery bounds
                    if nx > 0.60 or nx < 0.10 or ny < -0.60 or ny > 0.40:
                        r, g, b = 255, 255, 255 # white frame
                    else:
                        # Battery green cells
                        r, g, b = 34, 197, 94
                
                # E-rickshaw yellow roof (left side)
                if -0.70 < nx < 0.15 and -0.40 < ny < -0.05:
                    r, g, b = 250, 204, 21 # yellow roof
                
                # E-rickshaw green body
                if -0.75 < nx < 0.20 and -0.05 <= ny < 0.45:
                    r, g, b = 22, 163, 74 # green auto
                    # Headlight
                    if (-0.60 < nx < -0.45 or 0.0 < nx < 0.15) and 0.10 < ny < 0.25:
                        r, g, b = 254, 240, 138 # yellow headlight
                
                # Bluetooth badge (top right)
                bt_dist = math.sqrt((nx - 0.5)**2 + (ny + 0.4)**2)
                if bt_dist < 0.25:
                    r, g, b = 37, 99, 235 # bluetooth blue
                    if bt_dist > 0.22:
                        r, g, b = 255, 255, 255

            raw_data.extend([r, g, b, a])

    compressed = zlib.compress(bytes(raw_data), 9)

    def chunk(chunk_type, data):
        c = chunk_type + data
        crc = zlib.crc32(c) & 0xffffffff
        return struct.pack('>I', len(data)) + c + struct.pack('>I', crc)

    ihdr = struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', compressed) + chunk(b'IEND', b'')

    with open(filename, 'wb') as f:
        f.write(png)
    print(f"Generated {filename} ({width}x{height})")

make_png(192, 192, 'public/pwa-192x192.png')
make_png(512, 512, 'public/pwa-512x512.png')
make_png(512, 512, 'public/pwa-maskable-512x512.png')
make_png(180, 180, 'public/apple-touch-icon.png')
make_png(64, 64, 'public/favicon.ico')
