"""Parse the exported plan with the real OpenTimelineIO readers and compare with plan.json.
exit 0 = ok, 1 = mismatch, 3 = library not installed."""
import sys, json
try:
    import opentimelineio as otio
except ImportError:
    sys.exit(3)
d = sys.argv[1]
E = json.load(open(d + '/plan.json'))
fps = E['seq']['fps']
def fail(m): print(m); sys.exit(1)
# OTIO: every scene is one item (clip or gap), in order, same frames
t = otio.adapters.read_from_file(d + '/plan.otio')
items = list(t.tracks[0])
if len(items) != len(E['clips']): fail('otio item count %d != %d' % (len(items), len(E['clips'])))
for it, c in zip(items, E['clips']):
    if it.range_in_parent().start_time.to_frames() != c['start'] or it.duration().to_frames() != c['frames']: fail('otio timing #%d' % c['no'])
    if c['file'] and (not isinstance(it, otio.schema.Clip) or it.media_reference.target_url != (c['url'] or c['file'])): fail('otio media #%d' % c['no'])
    if not c['file'] and not isinstance(it, otio.schema.Gap): fail('otio gap #%d' % c['no'])
if round(t.duration().rate) != fps: fail('otio rate')
# Premiere/FCP7 XML: clips with media sit at their own start frame; gaps stay empty
x = otio.adapters.read_from_file(d + '/plan.xml', adapter_name='fcp_xml')
got = [(c.name, c.range_in_parent().start_time.to_frames(), c.duration().to_frames()) for c in x.tracks[0] if isinstance(c, otio.schema.Clip)]
want = [(c['file'], c['start'], c['frames']) for c in E['clips'] if c['file']]
if got != want: fail('xml clips %s != %s' % (got, want))
if len(list(x.tracks.markers)) != len(E['clips']): fail('xml markers %d' % len(list(x.tracks.markers)))
print('otio ok: %d items, xml %d clips' % (len(items), len(got)))
