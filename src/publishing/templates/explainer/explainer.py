"""{name}: publishing build {rel}. Audience: dispatch leads deciding whether to trial a change."""
# Math/CS: trace a concrete instance across matched diagrams before the notation.
# Change one premise, map the picture to symbols, then prove what generalizes.
from publishing.explainer import Explainer

source = 'Illustrative shift · 100 orders · one station per step · no overlap or rework'
title = 'Can we ship by noon?'
x = Explainer(__file__, title, author='Dispatch team')
x.title('{kicker}', title, 'At 9 am we have 180 minutes to ship 100 orders.', 'Dispatch team',
        src=source, notes='Can we ship by noon? The truck leaves in three hours. Which step would you speed up?')
x.diagram('The shift', 'Packing takes half the shift', 'diagram.svg',
          src=source, notes='Follow the batch from left to right. Picking takes an hour. Packing takes ninety minutes. Labels take thirty. That leaves no buffer. What if we halve label time?')
labels, packing = 30 // 2, 90 // 3
x.comparison('Time saved', [
    ('Labels −50%', labels, f'Faster labels buy only {labels} minutes',
     '[10s · pause] Half sounds impressive. But we still miss our half-hour buffer. What would a third off packing save?'),
    ('Packing −⅓', packing, f'Packing could save {packing} minutes',
     '[15s · point to the lower bar] A smaller cut saves twice as much time. Can we do that without more mistakes?'),
], unit='min', src='Scenario arithmetic · assumed reductions, not measured gains')
x.closing('Pilot decision', 'Test one batch on Monday', 'Ask the shift lead to trial a second packer.',
          [('100', 'Use a comparable batch.'), ('60 min', 'Target packing time.'), ('0', 'Allow no packing errors.')],
          src='Proposed trial criteria · one run cannot establish reliability',
          notes='Will you assign a second packer on Monday? Time the batch and check every order. If either target fails, keep the current plan. If both pass, repeat before changing staffing.')

TITLE, S, NOTES, AUTHOR = x.TITLE, x.S, x.NOTES, x.AUTHOR
