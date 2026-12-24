// What each system and part is, what it does, and how it is looked after.
// `match` lists the model's node-name prefixes that make up the part.
// `view` is the direction the camera looks from (x = front, y = up, z = right side of the car).
// Each vehicle at the bottom of this file has its own model file and its own list of systems.
const GAS = [
    {
        id: 'oil', name: 'Engine oil',
        blurb: 'Oil keeps the engine\'s moving parts from grinding against each other. Changing it on time is the most important routine service a car gets.',
        parts: [
            { id: 'oil_filter', name: 'Oil filter', match: ['oil_filter'], view: [0.9, 0.1, 1],
              what: 'Catches dirt and tiny metal particles so they don\'t keep circulating through the engine.',
              care: 'Replaced at every oil change.',
              signs: 'Usually none you can see, which is why it is changed on a schedule rather than when it fails.',
              interval: 'Every oil change' },
            { id: 'oil_pan', name: 'Oil pan and drain plug', match: ['oil_pan', 'oil_drain_plug'], view: [0.7, -0.25, 1],
              what: 'The pan at the bottom of the engine holds the oil when the engine is off. The drain plug is the bolt that is removed to let the old oil out.',
              care: 'During an oil change the plug comes out, the old oil drains, and the plug goes back in with a fresh washer.',
              signs: 'Oil spots under where the car is parked, or an oily film on the bottom of the pan.',
              interval: 'Checked at every oil change' },
            { id: 'dipstick', name: 'Dipstick', match: ['dipstick'], view: [0.6, 0.7, -1],
              what: 'A long metal strip that reaches down into the oil pan so you can check the oil level. Some newer cars use an electronic sensor instead.',
              care: 'With the engine off and the car on level ground, pull it out, wipe it, push it back in, and pull it again. The oil should sit between the two marks.',
              signs: 'A level at or below the low mark, or oil that looks milky or gritty.',
              interval: 'Check about once a month' },
            { id: 'oil_cap', name: 'Oil filler cap', match: ['oil_cap'], view: [1, 0.9, 0.5],
              what: 'Where new oil is poured into the engine. It is usually marked with an oil-can symbol or the oil grade.',
              care: 'Make sure it is tight after oil is added. The grade in your owner\'s manual is the one to use.',
              signs: 'A missing or loose cap, or thick sludge on its underside.',
              interval: 'Oil change: commonly every 5,000 to 10,000 miles' }
        ]
    },
    {
        id: 'engine', name: 'Engine',
        blurb: 'Burns fuel and air to turn the wheels. Most of its upkeep comes down to clean oil, clean air, a good spark, and staying cool.',
        parts: [
            { id: 'engine', name: 'Engine block and cylinder head', match: ['engine', 'crank_pulley'], view: [0.9, 0.6, 1],
              what: 'The block holds the pistons, and the head on top holds the valves. This engine has six cylinders in a row.',
              care: 'Oil changes on time, fresh coolant, and paying attention to warning lights go a long way.',
              signs: 'A check-engine light, knocking or ticking sounds, rough running, smoke from the exhaust, or fluid leaks.',
              interval: 'Follow the maintenance schedule' },
            { id: 'ignition_coils', name: 'Spark plugs and ignition coils', match: ['ignition_coils'], view: [0.5, 1, 0.5],
              what: 'Each cylinder has a spark plug that ignites the fuel, and a coil sitting on top of it that supplies the high voltage.',
              care: 'Spark plugs wear slowly and are replaced on a schedule. A coil is replaced when it fails.',
              signs: 'Rough idle, hesitation, harder starting, worse fuel economy, or a flashing check-engine light.',
              interval: 'Plugs: commonly 30,000 to 100,000 miles' },
            { id: 'serpentine_belt', name: 'Drive belt', match: ['serpentine_belt', 'belt_tensioner'], view: [1, 0.15, 0.25],
              what: 'One long rubber belt, turned by the engine, that drives the alternator, water pump and A/C compressor.',
              care: 'Inspected for cracks, fraying and glazing, and replaced before it breaks. The tensioner that keeps it tight is checked at the same time.',
              signs: 'Squealing at start-up, visible cracks, or a battery light and overheating if it breaks.',
              interval: 'Commonly 60,000 to 100,000 miles' },
            { id: 'intake_manifold', name: 'Intake manifold and throttle body', match: ['intake_manifold'], view: [0.7, 0.8, -1],
              what: 'The throttle body controls how much air enters the engine. The manifold shares that air evenly between the cylinders.',
              care: 'Usually needs nothing. The throttle body is sometimes cleaned if the idle becomes unsteady.',
              signs: 'An unsteady idle, hesitation, or a hissing sound from an air leak.',
              interval: 'As needed' },
            { id: 'ac_compressor', name: 'A/C compressor', match: ['ac_compressor'], view: [1, 0.1, -0.7],
              what: 'Pumps refrigerant through the air-conditioning system. It is driven by the drive belt and switches on when you ask for cold air.',
              care: 'No routine service. Running the A/C for a few minutes now and then, even in winter, keeps its seals from drying out.',
              signs: 'Air that is no longer cold, a loud click or grinding when the A/C switches on, or an oily leak near the compressor.',
              interval: 'As needed' }
        ]
    },
    {
        id: 'air', name: 'Air filters',
        blurb: 'The engine and the cabin each breathe through a paper filter. Both are inexpensive and easy to overlook.',
        parts: [
            { id: 'air_filter', name: 'Engine air filter', match: ['air_filter'], ghost: ['air_box'], view: [0.8, 1, -0.8],
              what: 'Keeps dust and grit out of the engine. It sits inside the black air box, shown here see-through.',
              care: 'Taken out and inspected, and replaced when it is dirty. Dusty roads clog it sooner.',
              signs: 'A filter that looks gray or packed with debris, or an engine that feels less responsive.',
              interval: 'Commonly 15,000 to 30,000 miles' },
            { id: 'cabin_filter', name: 'Cabin air filter', match: ['cabin_filter'], view: [0.9, 1, 0.6],
              what: 'Cleans the air that comes through the vents, trapping dust and pollen. On many cars it sits behind the glove box. On this one it is at the base of the windshield.',
              care: 'Replaced on a schedule, or sooner if you drive through a lot of dust or smoke.',
              signs: 'Weak airflow from the vents, a musty smell, or windows that fog more easily.',
              interval: 'Commonly 15,000 to 30,000 miles' }
        ]
    },
    {
        id: 'cooling', name: 'Cooling',
        blurb: 'Carries heat away from the engine. Coolant flows through the engine, then through the radiator, where moving air cools it back down.',
        parts: [
            { id: 'radiator', name: 'Radiator and fan', match: ['radiator', 'cooling_fan'], view: [1, 0.5, 0.8],
              what: 'Hot coolant passes through the radiator\'s thin tubes and fins and gives up its heat to the air. The electric fan pulls air through when the car is moving slowly.',
              care: 'Kept clear of leaves and bugs, and checked for leaks. The coolant inside is replaced on a schedule.',
              signs: 'A temperature gauge that climbs, coolant on the ground, or a sweet smell after driving.',
              interval: 'Coolant: commonly 30,000 to 100,000 miles' },
            { id: 'coolant_tank', name: 'Coolant reservoir', match: ['coolant_tank'], view: [0.8, 0.8, 1],
              what: 'Holds extra coolant and shows the level at a glance. The pink fluid here is coolant.',
              care: 'Check the level against the MIN and MAX marks when the engine is cold. Never open the cap on a hot engine.',
              signs: 'A level that drops between checks, or coolant that looks rusty or oily.',
              interval: 'Check about once a month' },
            { id: 'coolant_hoses', name: 'Coolant hoses', match: ['coolant_hoses'], view: [1, 0.9, 0.3],
              what: 'Rubber hoses that carry coolant between the engine and the radiator.',
              care: 'Squeezed and inspected when the engine is cool. Rubber hardens and cracks with age and heat.',
              signs: 'Hoses that feel soft, swollen or brittle, crusty residue at the clamps, or drips.',
              interval: 'Inspected at regular service' },
            { id: 'water_pump', name: 'Water pump', match: ['water_pump'], view: [1, 0.2, 0.2],
              what: 'Pushes coolant around the system. Here it is turned by the drive belt.',
              care: 'No routine service. On engines with a timing belt it is often replaced at the same time as the belt.',
              signs: 'Coolant dripping from the front of the engine, a whining noise, or a rising temperature gauge.',
              interval: 'As needed' }
        ]
    },
    {
        id: 'brakes', name: 'Brakes',
        blurb: 'Pressing the pedal pushes fluid to each wheel, where a caliper squeezes two pads against a spinning metal disc.',
        parts: [
            { id: 'brake_pads', name: 'Brake pads', match: ['brake_pads'], focus: ['brake_pads_FL', 'brake_caliper_FL'], view: [0.25, 0.25, -1],
              what: 'Blocks of friction material that press against the rotor to slow the car. They are designed to wear away.',
              care: 'Thickness is measured during service and the pads are replaced before the friction material is gone.',
              signs: 'A high-pitched squeal when braking, grinding, a longer stopping distance, or a brake warning light.',
              interval: 'Varies widely with driving: often 25,000 to 70,000 miles' },
            { id: 'brake_rotor', name: 'Brake rotors', match: ['brake_rotor'], focus: ['brake_rotor_FL'], view: [0.3, 0.2, -1],
              what: 'The metal discs that spin with the wheels. The pads clamp onto them to stop the car.',
              care: 'Checked for thickness, grooves and warping whenever the pads are done. They are resurfaced or replaced when worn.',
              signs: 'A pulsing brake pedal, a shaking steering wheel when braking, or deep grooves you can see through the wheel.',
              interval: 'Often every one or two sets of pads' },
            { id: 'brake_caliper', name: 'Brake calipers', match: ['brake_caliper'], focus: ['brake_caliper_FL'], view: [-0.2, 0.3, -1],
              what: 'The clamp at each wheel. Fluid pressure pushes its pistons, which squeeze the pads onto the rotor.',
              care: 'Inspected for leaks and for sliding freely. They usually last many years.',
              signs: 'The car pulling to one side when braking, uneven pad wear, a dragging feeling, or fluid on the inside of a wheel.',
              interval: 'Inspected with the brakes' },
            { id: 'brake_master', name: 'Brake fluid and master cylinder', match: ['brake_master'], view: [0.8, 0.9, -0.9],
              what: 'The master cylinder turns your foot\'s push into fluid pressure. The reservoir on top, with the yellow cap, holds the brake fluid.',
              care: 'Brake fluid absorbs moisture over time, so it is flushed and replaced on a schedule. The level is checked against the marks on the reservoir.',
              signs: 'A soft or sinking pedal, fluid that has turned dark, or a low level, which can also mean worn pads or a leak.',
              interval: 'Commonly every 2 to 3 years' }
        ]
    },
    {
        id: 'tires', name: 'Tires and wheels',
        blurb: 'The only parts of the car that touch the road. Pressure and tread affect stopping, handling and fuel use.',
        parts: [
            { id: 'tires', name: 'Tires', match: ['wheel_'], focus: ['wheel_FL'], view: [0.45, 0.2, -1],
              what: 'Grip the road, cushion the ride, and carry the whole weight of the car on four patches about the size of your hand.',
              care: 'Check pressure monthly against the sticker in the driver\'s door jamb. Rotating them evens out wear, and an alignment keeps them wearing straight.',
              signs: 'Tread worn down to the wear bars, uneven wear across the tire, cracks or bulges in the sidewall, or a vibration at speed.',
              interval: 'Pressure monthly. Rotation commonly every 5,000 to 8,000 miles' },
            { id: 'hubs', name: 'Wheel hubs and bearings', match: ['hub_'], focus: ['hub_FL'], view: [0.5, 0.2, -1],
              what: 'The hub is what the wheel bolts onto. The bearing inside it lets the wheel spin freely.',
              care: 'Sealed for life on most cars, so there is nothing to service. They are replaced when they wear out.',
              signs: 'A humming or growling that changes with speed or when turning, or looseness in the wheel.',
              interval: 'As needed' }
        ]
    },
    {
        id: 'suspension', name: 'Suspension and steering',
        blurb: 'Holds the tires on the road over bumps and points the car where you steer it.',
        parts: [
            { id: 'struts', name: 'Shocks, struts and springs', match: ['strut_', 'shock_', 'spring_'], focus: ['strut_FL'], view: [0.7, 0.4, -1],
              what: 'Springs hold the car up and absorb bumps. Shocks and struts stop the car from bouncing afterward.',
              care: 'Inspected for leaks and worn mounts. They wear gradually, so the change is easy to miss.',
              signs: 'Bouncing after bumps, nose-diving when braking, oily residue on a shock, or cupped tire wear.',
              interval: 'Inspected regularly. Often replaced after 50,000 to 100,000 miles' },
            { id: 'control_arms', name: 'Control arms and bushings', match: ['control_arm', 'subframe'], focus: ['control_arm_FL'], view: [0.6, 0.3, -1],
              what: 'Hinged links that connect each wheel to the car and let it move up and down. Rubber bushings at the joints absorb vibration.',
              care: 'Bushings and ball joints are checked for play and cracked rubber.',
              signs: 'Clunking over bumps, wandering steering, or uneven tire wear.',
              interval: 'Inspected at regular service' },
            { id: 'steering', name: 'Steering rack and tie rods', match: ['steering_rack', 'tie_rod'], view: [1, 0.5, -0.6],
              what: 'Turning the wheel slides the rack left or right. The tie rods at each end push and pull the front wheels.',
              care: 'Tie-rod ends and the rubber boots are checked for wear and tears. An alignment sets the wheels straight.',
              signs: 'Looseness or play in the steering, clunks when turning, or an off-centre steering wheel.',
              interval: 'Inspected at regular service' },
            { id: 'sway_bar', name: 'Sway bar and links', match: ['sway_bar'], view: [1, 0.45, 0.5],
              what: 'A steel bar that ties the left and right sides together to keep the car flatter in corners.',
              care: 'The small links and rubber bushings at its ends are checked for wear.',
              signs: 'A rattle or knock over small bumps, or more body lean in turns.',
              interval: 'Inspected at regular service' }
        ]
    },
    {
        id: 'electrical', name: 'Battery and charging',
        blurb: 'The battery starts the car. Once the engine is running, the alternator powers everything and recharges the battery.',
        parts: [
            { id: 'battery', name: 'Battery', match: ['battery'], view: [0.7, 0.9, 1],
              what: 'Stores the electricity needed to start the engine and runs the electronics when the engine is off. Some cars carry it in the trunk.',
              care: 'Terminals are kept clean and tight, and the battery can be load-tested to see how much life is left.',
              signs: 'Slow cranking, dim lights at start-up, a battery warning light, or white or green crust on the terminals.',
              interval: 'Commonly lasts 3 to 5 years' },
            { id: 'alternator', name: 'Alternator', match: ['alternator'], view: [1, 0.3, -0.8],
              what: 'A generator turned by the drive belt. It makes the car\'s electricity while the engine runs and keeps the battery charged.',
              care: 'No routine service. Its output is easy to test when the battery is checked.',
              signs: 'A battery warning light while driving, dimming headlights, or a battery that keeps going flat.',
              interval: 'As needed' }
        ]
    },
    {
        id: 'drivetrain', name: 'Transmission and drivetrain',
        blurb: 'Takes the engine\'s power and delivers it to the wheels. On this car that means the rear wheels.',
        parts: [
            { id: 'transmission', name: 'Transmission', match: ['transmission'], view: [0.3, 0.7, 1],
              what: 'Changes gears so the engine can work efficiently at any speed.',
              care: 'Its fluid is checked and replaced on a schedule. Some newer transmissions are sealed and are serviced differently.',
              signs: 'Slipping, harsh or delayed shifts, a burning smell, or red fluid on the ground.',
              interval: 'Fluid: commonly 30,000 to 100,000 miles' },
            { id: 'driveshaft', name: 'Driveshaft', match: ['driveshaft'], view: [0, 0.8, 1],
              what: 'A spinning steel tube that carries power from the transmission back to the rear axle.',
              care: 'The joints and centre support are inspected for play and torn rubber.',
              signs: 'A vibration that grows with speed, or a clunk when shifting between drive and reverse.',
              interval: 'Inspected at regular service' },
            { id: 'differential', name: 'Differential and axles', match: ['differential', 'axle_'], view: [-0.9, 0.7, 1],
              what: 'Splits power between the two driven wheels and lets them turn at different speeds in a corner. The axle shafts carry it out to the wheels.',
              care: 'The gear oil inside is replaced on a schedule, and the rubber axle boots are checked for tears.',
              signs: 'A whine or howl from the rear, clicking in turns, or grease flung around the inside of a wheel.',
              interval: 'Gear oil: commonly 30,000 to 60,000 miles' }
        ]
    },
    {
        id: 'exhaust', name: 'Exhaust',
        blurb: 'Carries burned gases from the engine to the back of the car, cleaning them and quieting them on the way.',
        parts: [
            { id: 'exhaust_manifold', name: 'Exhaust manifold', match: ['exhaust_manifold', 'exhaust_downpipe'], view: [0.7, 0.5, 1],
              what: 'Collects the exhaust from each cylinder into one pipe.',
              care: 'No routine service. It is checked for cracks and leaking gaskets.',
              signs: 'A ticking or puffing sound that is loudest on a cold start, or an exhaust smell under the hood.',
              interval: 'As needed' },
            { id: 'catalytic_converter', name: 'Catalytic converter', match: ['catalytic_converter'], view: [0.3, 0.6, 1],
              what: 'Uses precious metals to turn harmful exhaust gases into less harmful ones. The small sensors beside it measure oxygen so the engine can adjust its fuel.',
              care: 'No routine service. Keeping the engine running well is what protects it.',
              signs: 'A check-engine light, a rotten-egg smell, a rattle from underneath, or a failed smog check.',
              interval: 'As needed' },
            { id: 'muffler', name: 'Exhaust pipe and muffler', match: ['muffler', 'exhaust_pipe', 'exhaust_tips'], view: [-1, 0.6, 0.9],
              what: 'The pipe carries exhaust to the rear. The resonator and muffler cancel out most of the noise.',
              care: 'Checked for rust, holes and broken rubber hangers.',
              signs: 'An exhaust note that gets louder, rattling, or a pipe hanging lower than it should.',
              interval: 'Inspected at regular service' }
        ]
    },
    {
        id: 'fuel', name: 'Fuel',
        blurb: 'Stores the fuel and delivers it to the engine at a steady pressure.',
        parts: [
            { id: 'fuel_tank', name: 'Fuel tank and pump', match: ['fuel_tank'], view: [-0.6, 0.9, -1],
              what: 'The tank sits under the rear seat. An electric pump inside it sends fuel forward to the engine through a filter.',
              care: 'Keeping at least a quarter tank helps the pump stay cool. The fuel filter is replaced on a schedule where the car has a serviceable one.',
              signs: 'Long cranking before the engine starts, sputtering at speed, or a smell of fuel.',
              interval: 'Filter: per the owner\'s manual' }
        ]
    },
    {
        id: 'visibility', name: 'Lights, wipers and washer',
        blurb: 'What lets you see and be seen. These are the easiest things on the car to check yourself.',
        parts: [
            { id: 'lights', name: 'Headlights and taillights', match: ['headlights', 'taillights'], focus: ['headlights'], view: [1, 0.35, -0.6], exterior: true,
              what: 'Light the road ahead and show other drivers where you are and what you are doing.',
              care: 'Walk around the car with the lights on now and then, and have someone press the brake while you look. Cloudy lenses can be polished.',
              signs: 'A bulb that is out, a turn signal that blinks fast, or yellowed, hazy lenses.',
              interval: 'Check about once a month' },
            { id: 'wipers', name: 'Wiper blades', match: ['wipers'], view: [0.8, 1, -0.5], exterior: true,
              what: 'Rubber blades that clear rain from the windshield.',
              care: 'Replaced when the rubber hardens or tears. Sun and heat wear them out even when it doesn\'t rain.',
              signs: 'Streaks, skipping, squeaking, or a strip of rubber coming away from the blade.',
              interval: 'Commonly every 6 to 12 months' },
            { id: 'washer_tank', name: 'Washer fluid', match: ['washer_tank'], view: [0.9, 0.9, -1],
              what: 'The reservoir with the blue cap holds the fluid that sprays onto the windshield.',
              care: 'Top it up with washer fluid. It cleans better than plain water.',
              signs: 'Nothing sprays, or a low washer fluid light.',
              interval: 'Top up as needed' }
        ]
    }
];

// ---------------------------------------------------------------------------
// Hybrid. Parts it shares with the gas car reuse the text above; `part()` copies one and changes what differs.
const part = (systemId, partId, changes = {}) => ({ ...GAS.find(s => s.id === systemId).parts.find(p => p.id === partId), ...changes });

const HYBRID = [
    {
        id: 'hybrid', name: 'Hybrid system',
        blurb: 'A hybrid has a gas engine and electric motors that share the work. A large battery stores energy that would otherwise be lost as heat when slowing down, and the motors use it to help move the car. Anything orange is high voltage.',
        parts: [
            { id: 'hv_battery', name: 'High-voltage battery', match: ['hv_battery'], view: [-0.7, 0.9, -1],
              what: 'A pack of battery cells behind the rear seat that stores electricity for the electric motors. It runs at a few hundred volts, far more than an ordinary 12-volt car battery.',
              care: 'It charges itself as you drive and brake, so a regular hybrid is never plugged in. Driving the car regularly keeps it healthy. The orange service plug and cables are high voltage and should not be touched.',
              signs: 'A hybrid system warning light, fuel economy that drops noticeably, the engine running more than it used to, or a battery gauge that swings quickly between full and empty.',
              interval: 'Commonly lasts 100,000 to 200,000 miles' },
            { id: 'hv_fan', name: 'Battery cooling fan and vent', match: ['hv_fan'], view: [-0.5, 0.8, 1],
              what: 'The battery is cooled with air from the cabin. A small fan pulls air in through a vent beside the rear seat and blows it over the cells.',
              care: 'Keep the vent clear of bags, coats and pet hair. On many hybrids the vent has a filter screen that is cleaned or replaced.',
              signs: 'A fan you can hear running hard from the back seat, a vent that is blocked or dusty, or a battery temperature warning.',
              interval: 'Check the vent at each service' },
            { id: 'hv_cables', name: 'High-voltage cables', match: ['hv_cables'], view: [0.1, 0.8, -1],
              what: 'Thick orange cables carry power between the battery at the back and the inverter and motors at the front. On any hybrid or electric car, orange means high voltage.',
              care: 'Inspected for damage where they run under the car. They should not be touched, unplugged or cut.',
              signs: 'Damage to the orange covering after hitting something in the road, or a hybrid system warning light.',
              interval: 'Inspected at regular service' },
            { id: 'inverter', name: 'Inverter', match: ['inverter'], view: [0.9, 0.9, -0.8],
              what: 'The battery stores direct current and the motors run on alternating current. The inverter converts between the two in both directions. It also keeps the 12-volt battery charged, which is the job an alternator does on a gas car.',
              care: 'No routine service on the unit itself. It has its own coolant, which is checked and replaced on a schedule.',
              signs: 'A hybrid system warning light, or the car dropping into a reduced-power mode.',
              interval: 'As needed' },
            { id: 'inv_coolant', name: 'Inverter coolant', match: ['inv_coolant'], view: [0.8, 0.9, -1],
              what: 'A second cooling loop just for the hybrid electronics, separate from the engine\'s, with its own small reservoir and electric pump.',
              care: 'The level is checked against the marks on its reservoir when the car is off and cool. It is replaced on a schedule with the coolant type the manufacturer specifies.',
              signs: 'A level that drops between checks, or a hybrid system overheating warning.',
              interval: 'Per the owner\'s manual, often around 100,000 miles' },
            { id: 'motor_generator', name: 'Electric motor-generators', match: ['motor_generator'], view: [0.5, 0.5, -1],
              what: 'Two electric machines built into the transaxle. One mainly starts the engine and generates electricity. The other mainly drives the wheels, and when you slow down it works as a generator and recharges the battery.',
              care: 'No routine service. They are cooled and lubricated by the transaxle fluid.',
              signs: 'A new whine, a hybrid system warning light, or an engine that starts roughly.',
              interval: 'As needed' }
        ]
    },
    {
        id: 'brakes', name: 'Brakes',
        blurb: 'A hybrid slows down first with its electric motor, which recharges the battery, and then with ordinary brakes at each wheel. Because the motor does much of the work, the pads often last a long time.',
        parts: [
            part('brakes', 'brake_pads', {
              care: 'Thickness is measured during service and the pads are replaced before the friction material is gone. On a hybrid they wear slowly, so they are also checked for age and sticking.' }),
            part('brakes', 'brake_rotor', {
              care: 'Checked for thickness, grooves and warping whenever the brakes are inspected. Because a hybrid uses them less, rotors can rust or glaze before they wear thin.',
              interval: 'Inspected with the brakes' }),
            part('brakes', 'brake_caliper'),
            part('brakes', 'brake_master', { name: 'Brake fluid and brake actuator', view: [0.6, 1, -0.9],
              what: 'An electric pump and control unit blend the motor\'s braking with the regular brakes, so the pedal feels the same either way. The reservoir on top, with the yellow cap, holds the brake fluid.' })
        ]
    },
    {
        id: 'oil', name: 'Engine oil',
        blurb: 'The engine in a hybrid switches off and on as you drive, but its oil still ages and still needs changing on time.',
        parts: [
            part('oil', 'oil_filter', { view: [-0.2, 0.15, 1] }),
            part('oil', 'oil_pan', { view: [0.9, -0.2, 1] }),
            part('oil', 'dipstick', { view: [1, 0.7, 0.6] }),
            part('oil', 'oil_cap', { view: [0.8, 1, 0.9] })
        ]
    },
    {
        id: 'engine', name: 'Engine',
        blurb: 'A small gas engine that runs only when it is needed. On many hybrids, including this one, there is no drive belt at all: the water pump and the A/C compressor are electric.',
        parts: [
            part('engine', 'engine', { match: ['engine'], view: [0.9, 0.7, 1],
              what: 'The block holds the pistons, and the head on top holds the valves. This engine has four cylinders and sits sideways across the car. It shuts off whenever the electric motor can do the work.' }),
            part('engine', 'ignition_coils', { view: [0.6, 1, 0.8] }),
            part('engine', 'intake_manifold', { view: [1, 0.8, 0.4] }),
            part('engine', 'ac_compressor', { view: [1, 0.15, 0.9],
              what: 'Pumps refrigerant through the air-conditioning system. On this hybrid it has its own electric motor, powered through the orange cable, so the A/C keeps working when the engine is off.',
              care: 'No routine service. It uses its own type of oil, so A/C work on a hybrid has to use the right one.' })
        ]
    },
    {
        id: 'air', name: 'Air filters',
        blurb: 'The engine and the cabin each breathe through a paper filter. Both are inexpensive and easy to overlook.',
        parts: [
            part('air', 'air_filter', { view: [0.9, 1, -0.5] }),
            part('air', 'cabin_filter', { view: [0.8, 0.9, 1],
              what: 'Cleans the air that comes through the vents, trapping dust and pollen. On this car, as on many, it sits behind the glove box.' })
        ]
    },
    {
        id: 'cooling', name: 'Engine cooling',
        blurb: 'Carries heat away from the engine. Coolant flows through the engine, then through the radiator, where moving air cools it back down. The hybrid electronics have a separate loop of their own.',
        parts: [
            part('cooling', 'radiator', { view: [1, 0.6, 0.8] }),
            part('cooling', 'coolant_tank', { view: [0.5, 1, 1] }),
            part('cooling', 'coolant_hoses', { view: [1, 0.9, 0.7] }),
            part('cooling', 'water_pump', { view: [0.7, 0.3, 1],
              what: 'Pushes coolant around the engine. On this hybrid it is electric, so it can keep coolant moving even when the engine is off.',
              care: 'No routine service.',
              signs: 'A rising temperature gauge, an overheating warning, or coolant dripping near the pump.' })
        ]
    },
    {
        id: 'tires', name: 'Tires and wheels',
        blurb: 'The only parts of the car that touch the road. Pressure and tread affect stopping, handling and fuel use, and on a hybrid low pressure shows up quickly as worse mileage.',
        parts: [ part('tires', 'tires'), part('tires', 'hubs') ]
    },
    {
        id: 'suspension', name: 'Suspension and steering',
        blurb: 'Holds the tires on the road over bumps and points the car where you steer it.',
        parts: [
            part('suspension', 'struts'),
            part('suspension', 'control_arms'),
            part('suspension', 'steering', { view: [-0.4, 0.5, -1],
              what: 'Turning the wheel slides the rack left or right. The tie rods at each end push and pull the front wheels. The power assist is electric, so there is no steering fluid to check.' }),
            part('suspension', 'sway_bar', { view: [-0.6, 0.4, 1] }),
            { id: 'rear_axle_beam', name: 'Rear axle beam', match: ['rear_axle_beam'], view: [-0.15, 0.12, 1],
              what: 'A steel beam that joins the two rear wheels. It twists a little so each wheel can still move over bumps on its own.',
              care: 'The rubber bushings at its front pivots are checked for cracks.',
              signs: 'A clunk from the rear over bumps, or a rear end that feels loose in turns.',
              interval: 'Inspected at regular service' }
        ]
    },
    {
        id: 'electrical', name: '12-volt battery',
        blurb: 'A hybrid has no alternator and no starter motor. The inverter keeps a small 12-volt battery charged, and the electric motor starts the engine.',
        parts: [
            { id: 'battery', name: '12-volt battery', match: ['battery'], view: [1, 0.9, 0.9],
              what: 'A small ordinary battery that runs the lights, locks and computers and switches the hybrid system on. On some hybrids it is in the trunk or under the rear seat.',
              care: 'Tested like any car battery. Because it is small, it can go flat if the car sits unused for a few weeks.',
              signs: 'The car will not switch to READY, dim interior lights, or a cluster of warning lights at start-up.',
              interval: 'Commonly lasts 3 to 6 years' }
        ]
    },
    {
        id: 'drivetrain', name: 'Transaxle and drive axles',
        blurb: 'Delivers power from the engine and the electric motors to the front wheels.',
        parts: [
            { id: 'transaxle', name: 'Hybrid transaxle', match: ['transaxle'], view: [0.6, 0.4, -1],
              what: 'Takes the place of a conventional transmission. A set of gears blends power from the engine and the electric motors, so there are no gears to shift and no clutch.',
              care: 'Its fluid is replaced on a schedule. It needs one specific fluid, so the type in the owner\'s manual matters.',
              signs: 'A new whine or hum, fluid on the ground, or a warning light.',
              interval: 'Fluid: per the owner\'s manual, often 60,000 to 100,000 miles' },
            { id: 'cv_axles', name: 'Drive axles', match: ['cv_axle_'], view: [-0.5, 0.35, 1],
              what: 'Two shafts that carry power from the transaxle out to the front wheels. Flexible joints at each end let the wheels steer and move up and down.',
              care: 'The rubber boots that hold grease around each joint are checked for cracks and tears.',
              signs: 'Clicking when turning, a vibration when accelerating, or grease flung around the inside of a front wheel.',
              interval: 'Inspected at regular service' }
        ]
    },
    {
        id: 'exhaust', name: 'Exhaust',
        blurb: 'Carries burned gases from the engine to the back of the car, cleaning them and quieting them on the way.',
        parts: [
            part('exhaust', 'exhaust_manifold', { view: [-0.6, 0.6, 1] }),
            part('exhaust', 'catalytic_converter', { view: [0.4, 0.5, 1],
              what: 'Uses precious metals to turn harmful exhaust gases into less harmful ones. Converters on hybrids are a common target for theft.',
              care: 'No routine service. Parking in a garage or a well-lit spot, or fitting a shield over it, makes theft harder.',
              signs: 'A check-engine light, a rotten-egg smell, a rattle from underneath, a failed smog check, or a sudden very loud exhaust if it has been stolen.' }),
            part('exhaust', 'muffler', { match: ['muffler', 'exhaust_pipe'], view: [-1, 0.5, 0.9] })
        ]
    },
    {
        id: 'fuel', name: 'Fuel',
        blurb: 'Stores the fuel and delivers it to the engine at a steady pressure.',
        parts: [
            part('fuel', 'fuel_tank', { view: [-0.4, 0.8, -1],
              what: 'The tank sits under the rear seat, just ahead of the high-voltage battery. An electric pump inside it sends fuel forward to the engine.' })
        ]
    },
    {
        id: 'visibility', name: 'Lights, wipers and washer',
        blurb: 'What lets you see and be seen. These are the easiest things on the car to check yourself.',
        parts: [ part('visibility', 'lights'), part('visibility', 'wipers'), part('visibility', 'washer_tank', { view: [1, 0.8, -1] }) ]
    }
];

// ---------------------------------------------------------------------------
// `prefix` is stripped from the model's node names, so both cars can use the same part names.
const NOTE = 'Where parts sit and how often they need service vary by vehicle. Your owner\'s manual has the schedule for yours.';
export const VEHICLES = [
    { id: 'gas', name: 'Gas car', model: 'models/car.glb', prefix: '', paint: '#12357f',
      intro: 'A typical gas car with the engine in front driving the rear wheels.',
      disclaimer: 'This is an illustration of a typical rear-wheel-drive car. ' + NOTE,
      hoodView: { pos: [4.3, 2.6, -1.6], target: [1.25, 0.75, 0] },
      systems: GAS },
    { id: 'hybrid', name: 'Hybrid', model: 'models/hybrid.glb', prefix: 'hy_', paint: '#e9ebee',
      intro: 'A typical hybrid: a gas engine, electric motors and a high-voltage battery working together.',
      disclaimer: 'This is an illustration of a typical hybrid car. ' + NOTE,
      hoodView: { pos: [5.4, 2.7, -1.9], target: [1.55, 0.85, 0] },
      systems: HYBRID }
];
