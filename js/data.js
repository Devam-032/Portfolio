(function (root, factory) {
  var api = factory(root.Site || {});
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Site = Object.assign(root.Site || {}, api);
})(typeof self !== 'undefined' ? self : this, function (Site) {
  // Parking frame texture: set false to hide the cropped monochrome image.
  var SHOW_FIELD_IMAGE = true;

  var LAYERS = [
    { id: 'sense', num: '01', name: 'Sense', title: 'Perception input', items: [
      { text: 'LiDAR landmark detection', caseId: 'ekf-loc' },
      { text: 'Log-odds occupancy grid', caseId: 'scan-to-plan' }
    ] },
    { id: 'estimate', num: '02', name: 'Estimate', title: 'State estimation', items: [
      { text: 'Twin-IMU EKF', patent: true },
      { text: 'WSS + IMU fusion', caseId: 'wss-imu-pose' },
      { text: 'EKF localization', caseId: 'ekf-loc' }
    ] },
    { id: 'plan', num: '03', name: 'Plan', title: 'Motion planning', items: [
      { text: 'A* / Dijkstra / BFS', caseId: 'scan-to-plan' },
      { text: 'RDP smoothing', caseId: 'scan-to-plan' }
    ] },
    { id: 'control', num: '04', name: 'Control', title: 'Tracking control', items: [
      { text: 'Stanley vs LQR', caseId: 'stanley-lqr' },
      { text: 'RL auto-tuning', patent: true },
      { text: 'IVMC', patent: true }
    ] },
    { id: 'vehicle', num: '05', name: 'Vehicle', title: 'Proven on a car', items: [
      { text: 'L2 parking: mm-level', caseId: 'parking-lateral' },
      { text: 'Pose estimation deployed', caseId: 'wss-imu-pose' },
      { text: 'Test protocols' }
    ] }
  ];

  var CASES = [
    {
      id: 'parking-lateral', section: '2.1', layers: ['control', 'vehicle'],
      title: 'Heading-based lateral control for Level 2 parking',
      tags: ['Control', 'Vehicle', 'Autonomous parking'],
      summary: "Took over the lateral controller of a Level 2 automated parking function. It only corrected lateral deviation, and that loop was in broken pieces. I repaired the lateral loop, added heading control using a two-point heading error (the path direction between two points ahead of the vehicle versus the vehicle's heading), and combined both into one controller that drives the error to zero.",
      result: 'Lateral positioning error cut from 40–50 cm to millimeter-level on the vehicle.',
      evidence: 'vehicle',
      figure: { type: 'diagram', diagram: 'controlLoop', label: 'simplified', caption: 'Simplified structure: two-point heading error and lateral deviation feed one steering controller. No production parameters or data shown.' },
      stats: [{ label: 'Lateral positioning error', before: '40–50 cm', after: 'millimeter-level', unit: '' }],
      links: []
    },
    {
      id: 'wss-imu-pose', section: '2.2', layers: ['estimate', 'vehicle'],
      title: 'Wheel-speed and IMU pose estimation',
      tags: ['Estimation', 'Sensor fusion', 'Vehicle'],
      summary: 'Vehicle state estimation from on-board sensors only. The IMU drives the prediction step (yaw rate and acceleration propagate the state), and the wheel-speed sensors correct it (measured speed and wheel-based yaw rate), giving real-time pose in the local frame.',
      result: 'Deployed and proven on the vehicle as a standalone feature at millimeter-level accuracy.',
      evidence: 'vehicle',
      figure: { type: 'diagram', diagram: 'fusion', label: 'simplified', caption: 'Simplified structure: IMU predicts, wheel-speed sensors correct. No production parameters or data shown.' },
      links: []
    },
    {
      id: 'stanley-lqr', section: '2.3', layers: ['control'],
      title: 'Stanley vs LQR path tracking in CARLA',
      tags: ['Control', 'Simulation', 'CARLA'],
      summary: 'Same road and start pose at 8 m/s, tracked once with Stanley and once with LQR. The first 10 m are excluded from the statistics.',
      result: 'RMS cross-track error 0.062 m to 0.012 m, max 0.161 m to 0.044 m (Stanley to LQR).',
      equation: 'δ = −K·[e<sub>y</sub>, ė<sub>y</sub>, e<sub>ψ</sub>, ė<sub>ψ</sub>]<sup>T</sup> + δ<sub>ff</sub>(κ)',
      evidence: 'sim',
      figure: {
        type: 'csvChart', src: 'assets/stanley-vs-lqr.csv',
        chart: {
          xCol: 's_m', xMin: 10, xLabel: 'Distance along road (m)', yLabel: 'Cross-track error (m)',
          series: [
            { col: 'cte_stanley_m', label: 'Stanley', role: 'secondary' },
            { col: 'cte_lqr_m', label: 'LQR', role: 'primary' }
          ]
        },
        caption: 'Cross-track error along the road after the first 10 m (the same window as the statistics), simulation.'
      },
      stats: [
        { label: 'RMS cross-track error', before: '0.062', after: '0.012', unit: 'm' },
        { label: 'Max cross-track error', before: '0.161', after: '0.044', unit: 'm' }
      ],
      links: [{ label: 'Source on GitHub', href: 'https://github.com/Devam-032/carla-control-ws' }]
    },
    {
      id: 'ekf-loc', section: '2.4', layers: ['sense', 'estimate'],
      title: 'EKF localization with noisy odometry',
      tags: ['Estimation', 'Simulation', 'ROS 2'],
      summary: 'Simulated TurtleBot3 in Gazebo. Prediction uses the odometry motion model. Correction uses LiDAR-detected cylinder landmarks (range and bearing), associated to the known map with gating. Run over a 22 m loop with noisy odometry (265 updates).',
      result: 'Mean position error 0.30 m to 0.043 m, max 0.70 m to 0.10 m.',
      equation: 'x̂<sub>k|k</sub> = x̂<sub>k|k−1</sub> + K<sub>k</sub> (z<sub>k</sub> − h(x̂<sub>k|k−1</sub>))',
      evidence: 'sim',
      figure: {
        type: 'csvChart', src: 'assets/ekf-paths.csv',
        chart: {
          xLabel: 'x (m)', yLabel: 'y (m)', equalAspect: true,
          series: [
            { xCol: 'gt_x', col: 'gt_y', label: 'Ground truth', role: 'reference' },
            { xCol: 'odom_x', col: 'odom_y', label: 'Noisy odometry', role: 'secondary' },
            { xCol: 'ekf_x', col: 'ekf_y', label: 'EKF', role: 'primary' }
          ]
        },
        caption: 'Estimated paths against ground truth, simulation.'
      },
      stats: [
        { label: 'Mean position error', before: '0.30', after: '0.043', unit: 'm' },
        { label: 'Max position error', before: '0.70', after: '0.10', unit: 'm' }
      ],
      links: [{ label: 'Source on GitHub', href: 'https://github.com/Devam-032/ekf_localization_ros2' }]
    },
    {
      id: 'scan-to-plan', section: '2.5', layers: ['sense', 'plan', 'control'],
      title: 'Scan to plan, without Nav2',
      tags: ['Planning', 'Simulation', 'C++', 'ROS 2'],
      summary: 'LaserScan into a log-odds occupancy grid (Bresenham), then BFS, Dijkstra or A* on a 500×500 grid at 0.02 m, RDP smoothing, and Stanley tracking with curvature-based speed scaling. Written in C++ with no Nav2.',
      result: 'Full pipeline from raw scan to tracked path, running in simulation.',
      evidence: 'sim',
      figure: { type: 'video', src: 'assets/scan-to-plan.mp4', poster: 'assets/scan-to-plan.jpg', caption: 'Pipeline running in simulation.' },
      links: [{ label: 'Source on GitHub', href: 'https://github.com/Devam-032/scan-to-plan-ros2' }]
    },
    {
      id: 'agentic-validation', section: '2.6', layers: [],
      title: 'Agentic validation pipeline for safety requirements',
      tags: ['Tooling', 'LangGraph', 'RAG', 'BDD', 'Tested end to end'],
      summary: 'A LangGraph pipeline that turns one AV safety requirement into a runnable Behave test suite. Five agents hand off in order: a RAG coverage checker (ChromaDB cosine search, de-duplication), an ISO safety analyst that writes an 8-scenario blueprint from the standards and an ODD catalogue, a Gherkin feature generator with a compliance check, a step-definition generator with an ast.parse guard and a self-correcting loop, and a fixer that repairs ambiguous or duplicate steps. Standards (ISO 34502, BS ISO 34503, PAS 1883, SOTIF) are indexed into ChromaDB with bge-m3 embeddings. Runs on local LLMs through Ollama.',
      result: 'Tested end to end: a new AV safety requirement goes in, and Behave runs the generated features and step definitions, passing.',
      evidence: null,
      figure: { type: 'diagram', diagram: 'agents', caption: 'The five-agent pipeline. Each agent passes its artifact to the next through shared LangGraph state.' },
      links: []
    }
  ];

  var PATENTS = [
    { title: 'Twin-IMU inertial state estimation', status: 'Filed', year: 2025 },
    { title: 'Integrated Vehicle Motion Control (contribution)', status: 'Filed', year: 2025 },
    { title: 'RL-based automatic controller tuning', status: 'Patent pending', year: null }
  ];

  var TIMELINE = [
    { when: 'Sep 2025 – present', role: 'Senior Software Engineer, Autonomous Systems', org: 'KPIT', place: 'Bengaluru', points: [
      'Sole designer and developer of heading-based lateral control for Level 2 Autonomous Parking, validated on vehicle hardware.',
      'Developed WSS and IMU sensor fusion for real-time pose estimation, deployed on the vehicle as a standalone feature.',
      'Member of the offshore vehicle testing team: defined test protocols, designed scenarios, gave parameter tuning guidance.',
      'Built an agentic AI validation pipeline for automotive safety requirements.'
    ] },
    { when: 'Jan – Aug 2025', role: 'Software Engineering Intern, Autonomous Systems', org: 'KPIT', place: 'Bengaluru', points: [
      'Independently developed an EKF inertial sensor fusion algorithm over twin 6-DOF IMUs, from formulation to MATLAB testing and presentations. Patent filing under process.',
      'Contributed to Integrated Vehicle Motion Control through edge-case analysis and bug resolution across the control pipeline. Second patent filing under process.',
      'Exposure to 7-DOF vehicle dynamics modeling and MIL/SIL validation.'
    ] },
    { when: 'May – Jul 2024', role: 'Research Intern, Robotics Lab (Prof. Bijo Sebastian)', org: 'IIT Madras', place: 'Chennai', points: [
      'EKF localization for an indoor mobile robot: odometry-based prediction with LiDAR correction, validated in ROS and Gazebo and deployed on hardware.',
      'Designed a custom PCB integrating microcontroller interfaces, reducing hardware integration errors by 15%.'
    ] },
    { when: '2022 – 2023', role: 'Autonomous Systems Lead', org: 'SVNIT Surat, Team Drishti (Robotics Club)', place: 'Surat', points: [
      'Progressed from junior member to Autonomous Systems Lead.',
      'Led autonomy for Agastya at the International Rover Challenge (12th internationally).'
    ] },
    { when: 'May 2025', role: 'B.Tech, Electrical Engineering', org: 'SVNIT Surat', place: 'Surat', points: ['CGPA 8.32.'] }
  ];

  var PLATE = [
    { src: 'assets/agastya-rover.jpg', alt: 'Agastya rover', caption: 'Agastya, International Rover Challenge, 12th internationally' },
    { src: 'assets/gujcost-rover.jpg', alt: 'GUJCOST Robofest rover', caption: 'GUJCOST Robofest 3.0, 1st nationally' },
    { src: 'assets/irc-frame.jpg', alt: 'IRC 2023 presentation', caption: 'IRC 2023 presentation' },
    { src: null, alt: '', caption: 'ISRO Mission Chandra, autonomous rover with LiDAR mapping, 5th (final stage)' }
  ];

  var EVIDENCE = ['sim', 'hw', 'vehicle'];
  var FIGURES = ['csvChart', 'image', 'video', 'diagram'];

  function validateData(d) {
    var errs = [], layerIds = {}, caseIds = {};
    (d.LAYERS || []).forEach(function (l) { layerIds[l.id] = true; });
    (d.CASES || []).forEach(function (c) {
      if (caseIds[c.id]) errs.push('duplicate case id: ' + c.id);
      caseIds[c.id] = true;
    });
    (d.CASES || []).forEach(function (c) {
      (c.layers || []).forEach(function (id) {
        if (!layerIds[id]) errs.push('case ' + c.id + ': unknown layer ' + id);
      });
      if (c.evidence !== null && EVIDENCE.indexOf(c.evidence) < 0) errs.push('case ' + c.id + ': bad evidence ' + c.evidence);
      var f = c.figure;
      if (!f || FIGURES.indexOf(f.type) < 0) errs.push('case ' + c.id + ': unknown figure type');
      else if (f.type === 'csvChart' && !(f.chart && f.chart.series && f.chart.series.length)) errs.push('case ' + c.id + ': csvChart needs chart.series');
    });
    (d.LAYERS || []).forEach(function (l) {
      (l.items || []).forEach(function (it) {
        if (it.caseId && !caseIds[it.caseId]) errs.push('layer ' + l.id + ': item "' + it.text + '" has unknown caseId ' + it.caseId);
      });
    });
    return errs;
  }

  return { SHOW_FIELD_IMAGE: SHOW_FIELD_IMAGE, LAYERS: LAYERS, CASES: CASES, PATENTS: PATENTS, TIMELINE: TIMELINE, PLATE: PLATE, validateData: validateData };
});
