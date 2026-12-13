function JobSheet({ children, ...props }) {
  return (
    <form className="job-sheet" {...props}>
      {children}
    </form>
  )
}

export default JobSheet
