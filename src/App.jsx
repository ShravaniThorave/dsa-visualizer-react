import { useState, useRef } from "react"
import "./App.css"
import Aurora from "./components/Aurora"

function App() {
  const [array, setArray] = useState([64, 34, 25, 12, 22, 11, 90])
  const [comparing, setComparing] = useState([])
  const [swapping, setSwapping] = useState([])
  const [sorted, setSorted] = useState([])
  const [isSorting, setIsSorting] = useState(false)
  const [comparisons, setComparisons] = useState(0)
  const [swaps, setSwaps] = useState(0)
  const [speed, setSpeed] = useState(300)
  const [algorithm, setAlgorithm] = useState("bubble")
  const [inputValue, setInputValue] = useState("")
  const [inputError, setInputError] = useState("")
  const arrayRef = useRef([64, 34, 25, 12, 22, 11, 90])

  const sleep = (ms) => new Promise(r => setTimeout(r, ms))

  const randomArray = () => {
    if (isSorting) return
    const arr = Array.from({length: 10}, () =>
      Math.floor(Math.random() * 85) + 15
    )
    arrayRef.current = [...arr]
    setArray([...arr])
    setComparing([])
    setSwapping([])
    setSorted([])
    setComparisons(0)
    setSwaps(0)
    setInputValue("")
    setInputError("")
  }

  const handleCustomArray = () => {
    if (isSorting) return
    const values = inputValue
      .split(/[\s,]+/)
      .map(Number)
      .filter(n => !isNaN(n) && n > 0 && n <= 100)

    if (values.length < 2) {
      setInputError("Enter at least 2 numbers between 1 and 100")
      return
    }
    if (values.length > 12) {
      setInputError("Maximum 12 numbers allowed")
      return
    }

    setInputError("")
    arrayRef.current = [...values]
    setArray([...values])
    setComparing([])
    setSwapping([])
    setSorted([])
    setComparisons(0)
    setSwaps(0)
    setInputValue("")
  }

  const getColor = (index) => {
    if (sorted.includes(index)) return "var(--green)"
    if (swapping.includes(index)) return "var(--red)"
    if (comparing.includes(index)) return "var(--yellow)"
    return "var(--blue)"
  }

  const bubbleSort = async () => {
    let arr = [...arrayRef.current]
    let n = arr.length
    let compCount = 0
    let swapCount = 0
    let sortedIdx = []

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        setComparing([j, j + 1])
        compCount++
        setComparisons(compCount)
        await sleep(speed)
        if (arr[j] > arr[j + 1]) {
          setSwapping([j, j + 1])
          let temp = arr[j]
          arr[j] = arr[j + 1]
          arr[j + 1] = temp
          swapCount++
          setSwaps(swapCount)
          setArray([...arr])
          await sleep(speed)
        }
      }
      sortedIdx.push(n - 1 - i)
      setSorted([...sortedIdx])
    }
    sortedIdx.push(0)
    setSorted([...sortedIdx])
    setComparing([])
    setSwapping([])
    setIsSorting(false)
  }

  const selectionSort = async () => {
    let arr = [...arrayRef.current]
    let n = arr.length
    let compCount = 0
    let swapCount = 0
    let sortedIdx = []

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i
      for (let j = i + 1; j < n; j++) {
        setComparing([minIdx, j])
        compCount++
        setComparisons(compCount)
        await sleep(speed)
        if (arr[j] < arr[minIdx]) minIdx = j
      }
      if (minIdx !== i) {
        setSwapping([i, minIdx])
        let temp = arr[i]
        arr[i] = arr[minIdx]
        arr[minIdx] = temp
        swapCount++
        setSwaps(swapCount)
        setArray([...arr])
        await sleep(speed)
      }
      sortedIdx.push(i)
      setSorted([...sortedIdx])
    }
    sortedIdx.push(n - 1)
    setSorted([...sortedIdx])
    setComparing([])
    setSwapping([])
    setIsSorting(false)
  }

  const insertionSort = async () => {
    let arr = [...arrayRef.current]
    let n = arr.length
    let compCount = 0
    let swapCount = 0

    for (let i = 1; i < n; i++) {
      let key = arr[i]
      let j = i - 1
      setComparing([i])
      await sleep(speed)
      while (j >= 0 && arr[j] > key) {
        setSwapping([j, j + 1])
        arr[j + 1] = arr[j]
        swapCount++
        setSwaps(swapCount)
        setArray([...arr])
        await sleep(speed)
        compCount++
        setComparisons(compCount)
        j--
      }
      arr[j + 1] = key
      setArray([...arr])
    }
    setSorted([...Array(n).keys()])
    setComparing([])
    setSwapping([])
    setIsSorting(false)
  }

  const startSort = async () => {
    if (isSorting) return
    setIsSorting(true)
    setSorted([])
    setComparisons(0)
    setSwaps(0)
    arrayRef.current = [...array]
    if (algorithm === "bubble") await bubbleSort()
    else if (algorithm === "selection") await selectionSort()
    else if (algorithm === "insertion") await insertionSort()
  }

  const complexityMap = {
    bubble: { time: "O(n²)", space: "O(1)" },
    selection: { time: "O(n²)", space: "O(1)" },
    insertion: { time: "O(n²)", space: "O(1)" },
  }

  const maxVal = Math.max(...array)

  return (
    <>
      <Aurora
        colorStops={["#1a1a6e", "#6e1a6e", "#1a6e6e"]}
        amplitude={0.8}
        blend={0.4}
        speed={0.3}
      />
      <div className="app">
        <div className="header">
          <h1>DSA Algorithm Visualizer</h1>
          <p className="subtitle">Watch sorting algorithms come to life</p>
        </div>

        <div className="controls">
          <select
            value={algorithm}
            onChange={e => setAlgorithm(e.target.value)}
            disabled={isSorting}
          >
            <option value="bubble">Bubble Sort</option>
            <option value="selection">Selection Sort</option>
            <option value="insertion">Insertion Sort</option>
          </select>

          <button onClick={startSort} disabled={isSorting} className="btn-sort">
            {isSorting ? "Sorting..." : "▶ Sort"}
          </button>

          <button onClick={randomArray} disabled={isSorting} className="btn-random">
            ↺ Random Array
          </button>
        </div>

        <div className="speed-control">
          <label>Speed: {speed === 100 ? "Fast" : speed === 300 ? "Medium" : "Slow"}</label>
          <input
            type="range"
            min="100" max="800" step="100"
            value={speed}
            onChange={e => setSpeed(Number(e.target.value))}
            disabled={isSorting}
          />
        </div>

        <div className="custom-input">
          <div className="input-row">
            <input
              type="text"
              placeholder="Enter numbers: 5, 3, 8, 1, 9"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleCustomArray()}
              disabled={isSorting}
              className="array-input"
            />
            <button
              onClick={handleCustomArray}
              disabled={isSorting}
              className="btn-add"
            >
              Add Array
            </button>
          </div>
          {inputError && <p className="error">{inputError}</p>}
        </div>

        <div className="bars-container">
          {array.map((value, index) => (
            <div key={index} className="bar-wrapper">
              <div
                className="bar"
                style={{
                  height: `${(value / maxVal) * 260}px`,
                  backgroundColor: getColor(index),
                }}
              />
              <span className="bar-label">{value}</span>
            </div>
          ))}
        </div>

        <div className="stats">
          <div className="stat-card">
            <div className="stat-value">{comparisons}</div>
            <div className="stat-label">Comparisons</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{swaps}</div>
            <div className="stat-label">Swaps</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{complexityMap[algorithm].time}</div>
            <div className="stat-label">Time Complexity</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{complexityMap[algorithm].space}</div>
            <div className="stat-label">Space Complexity</div>
          </div>
        </div>

        <div className="legend">
          <div className="legend-item"><span className="dot blue"></span>Unsorted</div>
          <div className="legend-item"><span className="dot yellow"></span>Comparing</div>
          <div className="legend-item"><span className="dot red"></span>Swapping</div>
          <div className="legend-item"><span className="dot green"></span>Sorted</div>
        </div>
      </div>
    </>
  )
}

export default App