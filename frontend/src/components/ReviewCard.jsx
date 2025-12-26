export default function ReviewCard({ name, review, date }) {
  return (
    <div className="review-card">
      <div className="avatar"></div>
      <div>
        <div className="date">{date}</div>
        <h4>{name}</h4>
        <p>{review}</p>
      </div>
    </div>
  );
}
