namespace TaskApi.Models
{
    public class TaskItem
    {
        public Guid Id { get; set; }
        public string Description { get; set; }
        public bool IsCompleted { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? DueDate { get; set; }
        public Priority Priority { get; set; } = Priority.Medium;
        public string Category { get; set; } = "General";
    }

    public enum Priority
    {
        Low,
        Medium,
        High,
        Urgent
    }
}