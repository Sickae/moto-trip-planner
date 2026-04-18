import { parseGpx, buildGpx } from '@moto/utils';

const VALID_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Moto" xmlns="http://www.topografix.com/GPX/1/1">
  <trk>
    <name>Test Route</name>
    <trkseg>
      <trkpt lat="47.1" lon="11.5"><ele>800</ele></trkpt>
      <trkpt lat="47.2" lon="11.6"><ele>900</ele></trkpt>
      <trkpt lat="47.3" lon="11.7"><ele>1100</ele></trkpt>
    </trkseg>
  </trk>
</gpx>`;

const GPX_NO_ELEVATION = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" xmlns="http://www.topografix.com/GPX/1/1">
  <trk>
    <trkseg>
      <trkpt lat="47.1" lon="11.5"></trkpt>
      <trkpt lat="47.2" lon="11.6"></trkpt>
    </trkseg>
  </trk>
</gpx>`;

describe('GPX utilities', () => {
  describe('parseGpx', () => {
    it('parses valid GPX and returns coordinates', () => {
      const result = parseGpx(VALID_GPX);
      expect(result.coordinates).toHaveLength(3);
      // First coordinate: [lon, lat, ele]
      expect(result.coordinates[0]).toEqual([11.5, 47.1, 800]);
      expect(result.coordinates[1]).toEqual([11.6, 47.2, 900]);
    });

    it('extracts track name when present', () => {
      const result = parseGpx(VALID_GPX);
      expect(result.name).toBe('Test Route');
    });

    it('defaults elevation to 0 when not present', () => {
      const result = parseGpx(GPX_NO_ELEVATION);
      expect(result.coordinates[0]![2]).toBe(0);
    });

    it('throws on invalid XML', () => {
      expect(() => parseGpx('not xml at all {{{')).toThrow();
    });
  });

  describe('buildGpx', () => {
    it('builds valid GPX XML string from coordinates', () => {
      const coords: [number, number, number][] = [
        [11.5, 47.1, 800],
        [11.7, 47.3, 1000],
      ];
      const gpx = buildGpx('My Route', coords);

      expect(gpx).toContain('<?xml');
      expect(gpx).toContain('<gpx');
      expect(gpx).toContain('<trkpt');
      expect(gpx).toContain('lat="47.1"');
      expect(gpx).toContain('lon="11.5"');
      expect(gpx).toContain('<ele>800</ele>');
      expect(gpx).toContain('My Route');
    });

    it('round-trips through parseGpx', () => {
      const coords: [number, number, number][] = [
        [11.5, 47.1, 800],
        [11.6, 47.2, 900],
        [11.7, 47.3, 1100],
      ];
      const gpx = buildGpx('Round Trip', coords);
      const parsed = parseGpx(gpx);

      expect(parsed.coordinates).toHaveLength(3);
      expect(parsed.coordinates[0]![0]).toBeCloseTo(11.5, 4);
      expect(parsed.coordinates[0]![1]).toBeCloseTo(47.1, 4);
    });
  });
});
