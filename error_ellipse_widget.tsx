import React, { useState, useMemo } from 'react';
import { Slider } from '@/components/ui/slider';

const ErrorEllipseWidget = () => {
  const [sensorHeight, setSensorHeight] = useState(5); // in kilometers
  const [angleUncertainty, setAngleUncertainty] = useState(2);
  const [elevationAngle, setElevationAngle] = useState(45);
  const [horizontalRange, setHorizontalRange] = useState(200);
  const [azimuthUncertainty, setAzimuthUncertainty] = useState(1);

  const calculations = useMemo(() => {
    // Convert angles to radians
    const elevRad = (elevationAngle * Math.PI) / 180;
    const angleUncRad = (angleUncertainty * Math.PI) / 180;
    const azimuthUncRad = (azimuthUncertainty * Math.PI) / 180;
    
    // Convert sensor height from km to meters for calculations
    const sensorHeightM = sensorHeight * 1000;

    // Calculate slant range from sensor to target point on plane
    const slantRange = sensorHeightM / Math.sin(elevRad);
    
    // Calculate ground range
    const groundRange = sensorHeightM / Math.tan(elevRad);
    
    // Linear uncertainty at the target due to elevation angle uncertainty
    const rangeUncertainty = slantRange * angleUncRad;
    
    // Uncertainty components on the plane
    // Along the line of sight projection (range direction)
    const rangeErrorOnPlane = rangeUncertainty * Math.cos(elevRad);
    
    // Cross-range uncertainty due to azimuth uncertainty
    const crossRangeError = slantRange * azimuthUncRad;
    
    // For the error ellipse on the plane:
    // Semi-major axis (usually the range direction due to geometry)
    const semiMajor = Math.max(rangeErrorOnPlane, crossRangeError);
    const semiMinor = Math.min(rangeErrorOnPlane, crossRangeError);
    
    // Area of error ellipse
    const ellipseArea = Math.PI * semiMajor * semiMinor;
    
    // Additional geometric parameters
    const grazeAngle = 90 - elevationAngle; // Angle between sensor look direction and plane
    
    return {
      slantRange: (slantRange / 1000).toFixed(1), // Convert back to km for display
      groundRange: (groundRange / 1000).toFixed(1), // Convert back to km for display
      rangeUncertainty: rangeUncertainty.toFixed(0), // Keep in meters
      rangeErrorOnPlane: rangeErrorOnPlane.toFixed(0), // Keep in meters
      crossRangeError: crossRangeError.toFixed(0), // Keep in meters
      semiMajor: semiMajor.toFixed(0), // Keep in meters
      semiMinor: semiMinor.toFixed(0), // Keep in meters
      ellipseArea: (ellipseArea / 1000000).toFixed(2), // Convert to km² for display
      grazeAngle: grazeAngle.toFixed(1),
      // Store raw values for visualization
      groundRangeM: groundRange,
      semiMajorM: semiMajor,
      semiMinorM: semiMinor,
      rangeErrorOnPlaneM: rangeErrorOnPlane
    };
  }, [sensorHeight, angleUncertainty, elevationAngle, horizontalRange, azimuthUncertainty]);

  // SVG visualization parameters
  const svgWidth = 800;
  const svgHeight = 600;
  
  // Auto-scale based on the geometry
  const maxDimension = Math.max(
    calculations.groundRangeM,
    calculations.semiMajorM * 4,
    sensorHeight * 1000 // Convert km to m for comparison
  );
  const scale = Math.min(300 / maxDimension, 0.5); // Reduced max scale for larger distances

  // Side view visualization
  const sideViewCenterX = svgWidth * 0.25;
  const sideViewCenterY = svgHeight * 0.7;
  const sensorX = sideViewCenterX - calculations.groundRangeM * scale * 0.5;
  const sensorY = sideViewCenterY - sensorHeight * 1000 * scale; // Convert km to m
  const targetX = sensorX + calculations.groundRangeM * scale;
  const targetY = sideViewCenterY;

  // Top view parameters - centered and scaled
  const topViewCenterX = svgWidth * 0.75;
  const topViewCenterY = svgHeight * 0.4;
  const sensorTopX = topViewCenterX - calculations.groundRangeM * scale * 0.5;
  const sensorTopY = topViewCenterY;
  const targetTopX = topViewCenterX + calculations.groundRangeM * scale * 0.5;
  const targetTopY = topViewCenterY;
  
  // Error ellipse scaling
  const ellipseScaleX = calculations.semiMajorM * scale;
  const ellipseScaleY = calculations.semiMinorM * scale;

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Sensor Error Ellipse Calculator
      </h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700">Sensor Parameters</h3>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-600">
                Sensor Height: {sensorHeight} km
              </label>
              <Slider
                value={[sensorHeight]}
                onValueChange={([value]) => setSensorHeight(value)}
                min={0.1}
                max={50}
                step={0.1}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-600">
                Elevation Angle: {elevationAngle}°
              </label>
              <Slider
                value={[elevationAngle]}
                onValueChange={([value]) => setElevationAngle(value)}
                min={10}
                max={80}
                step={1}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-600">
                Angle Uncertainty (σ): {angleUncertainty}°
              </label>
              <Slider
                value={[angleUncertainty]}
                onValueChange={([value]) => setAngleUncertainty(value)}
                min={0.1}
                max={10}
                step={0.1}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-600">
                Azimuth Uncertainty (σ): {azimuthUncertainty}°
              </label>
              <Slider
                value={[azimuthUncertainty]}
                onValueChange={([value]) => setAzimuthUncertainty(value)}
                min={0.1}
                max={5}
                step={0.1}
                className="w-full"
              />
            </div>
          </div>

          {/* Results */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">Calculated Results</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Slant Range:</span>
                <span className="font-mono">{calculations.slantRange} km</span>
              </div>
              <div className="flex justify-between">
                <span>Ground Range:</span>
                <span className="font-mono">{calculations.groundRange} km</span>
              </div>
              <div className="flex justify-between">
                <span>Range Uncertainty:</span>
                <span className="font-mono">{calculations.rangeUncertainty} m</span>
              </div>
              <div className="flex justify-between">
                <span>Range Error on Plane:</span>
                <span className="font-mono">{calculations.rangeErrorOnPlane} m</span>
              </div>
              <div className="flex justify-between">
                <span>Cross-Range Error:</span>
                <span className="font-mono">{calculations.crossRangeError} m</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold">
                <span>Semi-Major Axis:</span>
                <span className="font-mono">{calculations.semiMajor} m</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Semi-Minor Axis:</span>
                <span className="font-mono">{calculations.semiMinor} m</span>
              </div>
              <div className="flex justify-between font-semibold text-blue-600">
                <span>Ellipse Area (1σ):</span>
                <span className="font-mono">{calculations.ellipseArea} km²</span>
              </div>
            </div>
          </div>
        </div>

        {/* Visualization */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">Geometry Visualization</h3>
          
          <svg width={svgWidth} height={svgHeight} className="border border-gray-300 bg-gray-50">
            {/* Grid lines for reference */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E5E5E5" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            
            {/* Side View */}
            <g>
              <text x="20" y="30" className="text-lg font-semibold fill-gray-700">Side View (Elevation)</text>
              
              {/* Coordinate axes */}
              <line x1="50" y1={sideViewCenterY + 50} x2={sideViewCenterX + 150} y2={sideViewCenterY + 50} 
                    stroke="#333" strokeWidth="1" markerEnd="url(#arrowhead)" />
              <line x1="50" y1={sideViewCenterY + 50} x2="50" y2={sensorY - 20} 
                    stroke="#333" strokeWidth="1" markerEnd="url(#arrowhead)" />
              <text x={sideViewCenterX + 120} y={sideViewCenterY + 65} className="text-xs fill-gray-600">Range</text>
              <text x="25" y={sensorY} className="text-xs fill-gray-600">Height</text>
              
              {/* Ground plane */}
              <line 
                x1="50" y1={sideViewCenterY} 
                x2={sideViewCenterX + 150} y2={sideViewCenterY}
                stroke="#8B4513" 
                strokeWidth="4"
              />
              <text x="55" y={sideViewCenterY + 15} className="text-xs fill-gray-600">Ground Plane</text>
              
              {/* Sensor */}
              <circle cx={sensorX} cy={sensorY} r="6" fill="#FF4444" stroke="#AA0000" strokeWidth="2" />
              <text x={sensorX - 25} y={sensorY - 15} className="text-sm font-semibold fill-gray-700">Sensor</text>
              
              {/* Line of sight with uncertainty cone */}
              <line 
                x1={sensorX} y1={sensorY} 
                x2={targetX} y2={targetY}
                stroke="#4444FF" 
                strokeWidth="2"
              />
              
              {/* Uncertainty cone */}
              <path
                d={`M ${sensorX} ${sensorY} 
                   L ${targetX + calculations.rangeErrorOnPlaneM * scale} ${targetY}
                   M ${sensorX} ${sensorY}
                   L ${targetX - calculations.rangeErrorOnPlaneM * scale} ${targetY}`}
                stroke="#FF6666"
                strokeWidth="1.5"
                strokeDasharray="4,2"
              />
              
              {/* Target point with uncertainty */}
              <circle cx={targetX} cy={targetY} r="4" fill="#44FF44" stroke="#008800" strokeWidth="2" />
              <line 
                x1={targetX - calculations.rangeErrorOnPlaneM * scale} y1={targetY - 5}
                x2={targetX + calculations.rangeErrorOnPlaneM * scale} y2={targetY - 5}
                stroke="#FF4444" strokeWidth="3"
              />
              <text x={targetX - 20} y={targetY + 20} className="text-sm font-semibold fill-gray-700">Target</text>
              
              {/* Dimensions */}
              <line 
                x1={sensorX - 15} y1={sensorY} 
                x2={sensorX - 15} y2={targetY}
                stroke="#666" strokeWidth="1"
              />
              <text x={sensorX - 45} y={(sensorY + targetY)/2} className="text-sm fill-gray-600">
                {sensorHeight} km
              </text>
              
              <line 
                x1={sensorX} y1={targetY + 15} 
                x2={targetX} y2={targetY + 15}
                stroke="#666" strokeWidth="1"
              />
              <text x={(sensorX + targetX)/2 - 25} y={targetY + 30} className="text-sm fill-gray-600">
                {calculations.groundRange} km
              </text>
              
              {/* Angle arc */}
              <path
                d={`M ${sensorX + 30} ${sensorY} A 30 30 0 0 1 ${sensorX + 30 * Math.cos(elevationAngle * Math.PI / 180)} ${sensorY + 30 * Math.sin(elevationAngle * Math.PI / 180)}`}
                fill="none"
                stroke="#666"
                strokeWidth="2"
              />
              <text x={sensorX + 35} y={sensorY + 10} className="text-sm font-semibold fill-gray-600">
                {elevationAngle}°
              </text>
            </g>
            
            {/* Top View - Plan View */}
            <g>
              <text x={svgWidth/2 + 50} y="30" className="text-lg font-semibold fill-gray-700">Plan View - Error Ellipse</text>
              
              {/* Coordinate axes */}
              <line x1={topViewCenterX - 150} y1={topViewCenterY + 100} x2={topViewCenterX + 100} y2={topViewCenterY + 100} 
                    stroke="#333" strokeWidth="1" markerEnd="url(#arrowhead)" />
              <line x1={topViewCenterX - 100} y1={topViewCenterY + 100} x2={topViewCenterX - 100} y2={topViewCenterY - 100} 
                    stroke="#333" strokeWidth="1" markerEnd="url(#arrowhead)" />
              <text x={topViewCenterX + 70} y={topViewCenterY + 115} className="text-xs fill-gray-600">East</text>
              <text x={topViewCenterX - 130} y={topViewCenterY - 90} className="text-xs fill-gray-600">North</text>
              
              {/* Sensor position */}
              <circle cx={sensorTopX} cy={sensorTopY} r="6" fill="#FF4444" stroke="#AA0000" strokeWidth="2" />
              <text x={sensorTopX - 30} y={sensorTopY - 15} className="text-sm font-semibold fill-gray-700">Sensor</text>
              
              {/* Line to target */}
              <line 
                x1={sensorTopX} y1={sensorTopY}
                x2={targetTopX} y2={targetTopY}
                stroke="#4444FF" 
                strokeWidth="2"
                strokeDasharray="5,5"
              />
              
              {/* Multiple confidence ellipses */}
              {/* 3-sigma (99.7%) */}
              <ellipse
                cx={targetTopX}
                cy={targetTopY}
                rx={Math.max(ellipseScaleX * 3, 3)}
                ry={Math.max(ellipseScaleY * 3, 3)}
                fill="rgba(255, 68, 68, 0.05)"
                stroke="#FF9999"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
              
              {/* 2-sigma (95.4%) */}
              <ellipse
                cx={targetTopX}
                cy={targetTopY}
                rx={Math.max(ellipseScaleX * 2, 3)}
                ry={Math.max(ellipseScaleY * 2, 3)}
                fill="rgba(255, 68, 68, 0.1)"
                stroke="#FF6666"
                strokeWidth="1.5"
                strokeDasharray="4,2"
              />
              
              {/* 1-sigma (68.3%) */}
              <ellipse
                cx={targetTopX}
                cy={targetTopY}
                rx={Math.max(ellipseScaleX, 3)}
                ry={Math.max(ellipseScaleY, 3)}
                fill="rgba(255, 68, 68, 0.2)"
                stroke="#FF4444"
                strokeWidth="2"
              />
              
              {/* Target center point */}
              <circle cx={targetTopX} cy={targetTopY} r="4" fill="#44FF44" stroke="#008800" strokeWidth="2" />
              <text x={targetTopX + 15} y={targetTopY - 10} className="text-sm font-semibold fill-gray-700">Target</text>
              
              {/* Scale reference */}
              <g transform={`translate(${topViewCenterX - 140}, ${topViewCenterY + 120})`}>
                <line x1="0" y1="0" x2="50" y2="0" stroke="#333" strokeWidth="2" />
                <line x1="0" y1="-3" x2="0" y2="3" stroke="#333" strokeWidth="1" />
                <line x1="50" y1="-3" x2="50" y2="3" stroke="#333" strokeWidth="1" />
                <text x="15" y="-8" className="text-xs fill-gray-600">
                  {(50/scale/1000).toFixed(1)} km
                </text>
              </g>
              
              {/* Legend */}
              <g transform={`translate(${topViewCenterX + 80}, ${topViewCenterY - 80})`}>
                <text x="0" y="0" className="text-sm font-semibold fill-gray-700">Confidence:</text>
                <line x1="0" y1="15" x2="20" y2="15" stroke="#FF4444" strokeWidth="2" />
                <text x="25" y="19" className="text-xs fill-gray-600">1σ (68%)</text>
                <line x1="0" y1="30" x2="20" y2="30" stroke="#FF6666" strokeWidth="1.5" strokeDasharray="4,2" />
                <text x="25" y="34" className="text-xs fill-gray-600">2σ (95%)</text>
                <line x1="0" y1="45" x2="20" y2="45" stroke="#FF9999" strokeWidth="1" strokeDasharray="2,2" />
                <text x="25" y="49" className="text-xs fill-gray-600">3σ (99.7%)</text>
              </g>
            </g>
            
            {/* Arrow marker definition */}
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="7" 
                      refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#333" />
              </marker>
            </defs>
          </svg>

          <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
            <strong>Enhanced 2D Visualization:</strong> The side view shows the sensor geometry with uncertainty cone, 
            while the plan view displays multiple confidence ellipses: <span className="font-semibold">1σ (68% confidence)</span>, 
            <span className="font-semibold">2σ (95% confidence)</span>, and <span className="font-semibold">3σ (99.7% confidence)</span>. 
            The visualization auto-scales based on geometry and includes coordinate axes with proper proportions.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorEllipseWidget;