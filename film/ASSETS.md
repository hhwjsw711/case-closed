# Film assets and licences

| Asset | Source | Licence |
|---|---|---|
| GreenChair_01, binder_notebook, book_encyclopedia_set_01, cassette_player, desk_lamp_arm_01, drawer_cabinet, hanging_picture_frame_01, magnifying_glass_01, mantel_clock_01, metal_trash_can, round_spectacles, standing_picture_frame_01, stationery_supplies, tea_set_01, vintage_radio_transceiver, vintage_stapler, vintage_suitcase, wall_clock, wooden_bookshelf_worn (models; a few were tried and not used) | [Poly Haven](https://polyhaven.com) | CC0 |
| dark_wood, plastered_wall_04, wood_table_worn, brown_leather (textures) | Poly Haven | CC0 |
| Special Elite | Fontsource | Apache-2.0 |
| Caveat, Old Standard TT, Oswald | Fontsource | OFL-1.1 |

Original to this project: the room, window and rain, harbour painting, desk, lamp, telephone, computer, wall clock, evidence board, pins, thread, case folder and stamp (`office.py`), every document, photograph and silhouette, all sound effects and the original score (`sound.py`, `trailer/sound.py`).

The screens, the interview transcript and the till roll are recordings of the real game. No real people appear.

`office.blend`, the downloaded models (`fetch.py`) and the full-quality master are left out for size; `office.py` builds the scene again.

Render: Blender Cycles key frames at 960 x 402, in-between frames by optical flow (`cut.py`), finished at 1920 x 1080, 24 fps.
Rebuild: `harbour.py`, `papers.mjs`, `type.mjs`, `blender -b -P film/office.py`, `run.py`, `segs.sh`, `sound.py`.
