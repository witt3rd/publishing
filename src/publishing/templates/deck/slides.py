"""{name}: publishing build {rel}. Standalone decision brief for dispatch leads."""
from publishing.page import Deck

d = Deck(__file__, 'Can we ship by noon?')
d.title('{kicker}', 'Can we ship by noon?', 'A 9 am start leaves exactly three hours for 100 orders.',
        ['<b>Baseline.</b> The last label goes on as the truck leaves.',
         '<b>Goal.</b> Finish by 11:30 so a delay need not cost us the shipment.',
         '<b>Decision.</b> Lend packing one extra person for a trial.'],
        'Illustrative shift · sequential steps without rework')
d.slide('The shift', 'Packing takes half the shift', 'Even instant labels would leave only 30 minutes to spare.',
        f'<div class="diagram" style="width:1500px; margin:0 auto">{d.svg("diagram.svg")}</div>',
        'Illustrative baseline · 60 + 90 + 30 = 180 minutes')
d.slide('Pilot decision', 'Test one batch on Monday', 'Halving label time saves 15 minutes. Cutting packing by a third saves 30.',
        '<div class="stack">'
        + d.q(1, 'Can packing hit 60 minutes?', 'These savings are targets, not forecasts.',
              'Assign a second packer for 100 comparable orders. Check every order.',
              'Repeat only if packing takes at most an hour with zero errors. Otherwise stop.')
        + '</div>')
TITLE, S = d.TITLE, d.S
